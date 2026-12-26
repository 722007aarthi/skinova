import json
import random
import shutil
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
from PIL import Image

BASE_DIR = Path(__file__).resolve().parents[2]
RAW_DIR = BASE_DIR / "app" / "dataset" / "raw"
SPLIT_DIR = BASE_DIR / "app" / "dataset" / "split"
TRAINED_DIR = BASE_DIR / "trained_models"

MODEL_PATH = TRAINED_DIR / "skin_classifier.keras"
CLASSES_PATH = TRAINED_DIR / "class_names.json"
METRICS_PATH = TRAINED_DIR / "metrics.json"

IMG_SIZE = (224, 224)
IMG_EXTS = {".jpg", ".jpeg", ".png", ".webp", ".bmp"}
SEED = 42


def display_label(folder_name: str) -> str:
    return folder_name.replace("_", " ").replace("-", " ").strip().title()


def collect_valid_images() -> dict[str, list[Path]]:
    if not RAW_DIR.exists():
        raise FileNotFoundError(f"Dataset folder not found: {RAW_DIR}")

    classes: dict[str, list[Path]] = {}
    for class_dir in sorted(p for p in RAW_DIR.iterdir() if p.is_dir()):
        valid_files: list[Path] = []
        for file_path in sorted(class_dir.iterdir()):
            if not file_path.is_file() or file_path.suffix.lower() not in IMG_EXTS:
                continue
            try:
                with Image.open(file_path) as img:
                    img.convert("RGB").verify()
                valid_files.append(file_path)
            except Exception:
                print(f"Skipping unreadable image: {file_path}")
        if valid_files:
            classes[class_dir.name] = valid_files

    if len(classes) < 2:
        raise ValueError(
            f"Need at least 2 disease classes with valid images in {RAW_DIR}. Found: {list(classes.keys())}"
        )
    return classes


def build_split_folders(classes: dict[str, list[Path]]) -> dict[str, dict[str, int]]:
    rng = random.Random(SEED)
    for split_name in ("train", "validation", "test"):
        split_path = SPLIT_DIR / split_name
        if split_path.exists():
            shutil.rmtree(split_path)
        split_path.mkdir(parents=True, exist_ok=True)

    summary: dict[str, dict[str, int]] = {"train": {}, "validation": {}, "test": {}}

    for class_name, files in classes.items():
        shuffled = list(files)
        rng.shuffle(shuffled)
        total = len(shuffled)

        if total >= 6:
            n_val = max(1, round(total * 0.15))
            n_test = max(1, round(total * 0.15))
            n_train = total - n_val - n_test
        elif total >= 3:
            n_val = 1
            n_test = 1
            n_train = total - 2
        else:
            n_train = total
            n_val = 0
            n_test = 0

        splits = {
            "train": shuffled[:n_train],
            "validation": shuffled[n_train : n_train + n_val],
            "test": shuffled[n_train + n_val :],
        }

        for split_name, split_files in splits.items():
            dest_dir = SPLIT_DIR / split_name / class_name
            dest_dir.mkdir(parents=True, exist_ok=True)
            for idx, src in enumerate(split_files):
                shutil.copy2(src, dest_dir / f"{idx:03d}_{src.name}")
            summary[split_name][class_name] = len(split_files)

    return summary


def load_split_arrays(split_name: str, class_names: list[str]) -> tuple[np.ndarray, np.ndarray]:
    images = []
    labels = []
    for class_idx, class_name in enumerate(class_names):
        folder = SPLIT_DIR / split_name / class_name
        if not folder.exists():
            continue
        for file_path in sorted(folder.iterdir()):
            if not file_path.is_file() or file_path.suffix.lower() not in IMG_EXTS:
                continue
            with Image.open(file_path) as img:
                rgb = img.convert("RGB").resize(IMG_SIZE)
                images.append(np.asarray(rgb, dtype=np.float32))
                labels.append(class_idx)

    if not images:
        return np.empty((0, *IMG_SIZE, 3), dtype=np.float32), np.empty((0,), dtype=np.int32)
    return np.stack(images, axis=0), np.asarray(labels, dtype=np.int32)


def main():
    import tensorflow as tf
    from tensorflow.keras import layers
    from tensorflow.keras.applications import MobileNetV2
    from tensorflow.keras.applications.mobilenet_v2 import preprocess_input

    tf.random.set_seed(SEED)
    np.random.seed(SEED)

    classes = collect_valid_images()
    class_names = sorted(classes.keys())
    display_names = [display_label(name) for name in class_names]
    num_classes = len(class_names)

    print("Found classes:")
    for name in class_names:
        print(f"  - {name}: {len(classes[name])} images")

    split_summary = build_split_folders(classes)
    print("Split summary:", json.dumps(split_summary, indent=2))

    x_train, y_train = load_split_arrays("train", class_names)
    x_val, y_val = load_split_arrays("validation", class_names)
    x_test, y_test = load_split_arrays("test", class_names)

    # Preprocess using MobileNetV2 scaling [-1, 1]
    x_train_pre = preprocess_input(x_train.copy())
    x_val_pre = preprocess_input(x_val.copy()) if len(x_val) else x_val
    x_test_pre = preprocess_input(x_test.copy()) if len(x_test) else x_test

    # Balanced class weights so smaller classes aren't ignored
    counts = np.bincount(y_train, minlength=num_classes).astype(np.float32)
    total_train = float(len(y_train))
    class_weight = {
        idx: float(total_train / (num_classes * max(counts[idx], 1.0)))
        for idx in range(num_classes)
    }

    augmentation = tf.keras.Sequential(
        [
            layers.RandomFlip("horizontal_and_vertical"),
            layers.RandomRotation(0.15),
            layers.RandomZoom(0.15),
            layers.RandomContrast(0.15),
        ],
        name="data_augmentation",
    )

    base_model = MobileNetV2(
        weights="imagenet",
        include_top=False,
        input_shape=(*IMG_SIZE, 3),
    )
    base_model.trainable = False

    inputs = tf.keras.Input(shape=(*IMG_SIZE, 3), name="image_input")
    x = augmentation(inputs)
    x = base_model(x, training=False)
    x = layers.GlobalAveragePooling2D()(x)
    x = layers.Dropout(0.35)(x)
    x = layers.Dense(128, activation="relu")(x)
    x = layers.Dropout(0.25)(x)
    outputs = layers.Dense(num_classes, activation="softmax", name="predictions")(x)

    model = tf.keras.Model(inputs=inputs, outputs=outputs, name="skinova_mobilenetv2")
    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=1e-3),
        loss="sparse_categorical_crossentropy",
        metrics=["accuracy"],
    )

    # Expand small training sets with light epochs
    batch_size = min(8, max(2, len(x_train)))
    epochs = 20 if len(x_train) < 100 else 12

    callbacks = [
        tf.keras.callbacks.EarlyStopping(
            monitor="val_loss" if len(x_val) else "loss",
            patience=5,
            restore_best_weights=True,
        )
    ]

    fit_kwargs = {
        "x": x_train_pre,
        "y": y_train,
        "batch_size": batch_size,
        "epochs": epochs,
        "class_weight": class_weight,
        "callbacks": callbacks,
        "verbose": 2,
    }
    if len(x_val):
        fit_kwargs["validation_data"] = (x_val_pre, y_val)

    history = model.fit(**fit_kwargs)

    train_loss, train_acc = model.evaluate(x_train_pre, y_train, verbose=0)
    val_loss, val_acc = model.evaluate(x_val_pre, y_val, verbose=0) if len(x_val) else (None, None)
    test_loss, test_acc = model.evaluate(x_test_pre, y_test, verbose=0) if len(x_test) else (None, None)

    TRAINED_DIR.mkdir(parents=True, exist_ok=True)
    model.save(MODEL_PATH)

    # Export clean, quantized TFLite model (no augmentation layers) for fast CPU inference
    try:
        clean_input = tf.keras.Input(shape=(*IMG_SIZE, 3), dtype=tf.float32)
        cx = clean_input
        for layer in model.layers:
            if layer.name in ("image_input", "data_augmentation"):
                continue
            cx = layer(cx)
        clean_model = tf.keras.Model(clean_input, cx)
        converter = tf.lite.TFLiteConverter.from_keras_model(clean_model)
        converter.optimizations = [tf.lite.Optimize.DEFAULT]
        tflite_bytes = converter.convert()
        (TRAINED_DIR / "skin_classifier.tflite").write_bytes(tflite_bytes)
        print(f"Exported fast TFLite model: {len(tflite_bytes) / 1e6:.2f} MB")
    except Exception as exc:
        print(f"TFLite export skipped: {exc}")

    CLASSES_PATH.write_text(
        json.dumps(
            {
                "raw_classes": class_names,
                "display_names": display_names,
                "img_size": list(IMG_SIZE),
            },
            indent=2,
        ),
        encoding="utf-8",
    )

    metrics = {
        "trained_at": datetime.now(timezone.utc).isoformat(),
        "model": "MobileNetV2 (transfer learning)",
        "classes": class_names,
        "display_names": display_names,
        "total_images": int(sum(len(v) for v in classes.values())),
        "split_summary": split_summary,
        "epochs_run": len(history.history.get("loss", [])),
        "train_accuracy": round(float(train_acc), 4),
        "validation_accuracy": round(float(val_acc), 4) if val_acc is not None else None,
        "test_accuracy": round(float(test_acc), 4) if test_acc is not None else None,
        "train_loss": round(float(train_loss), 4),
        "validation_loss": round(float(val_loss), 4) if val_loss is not None else None,
        "test_loss": round(float(test_loss), 4) if test_loss is not None else None,
        "note": "Small dataset prototype model. Add more balanced images per class for stronger clinical generalization.",
    }
    METRICS_PATH.write_text(json.dumps(metrics, indent=2), encoding="utf-8")

    print("\nTRAINING_COMPLETE")
    print(json.dumps(metrics, indent=2))


if __name__ == "__main__":
    main()
