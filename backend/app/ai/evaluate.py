import json
from pathlib import Path
import numpy as np
from PIL import Image

BASE_DIR = Path(__file__).resolve().parents[2]
SPLIT_TEST_DIR = BASE_DIR / "app" / "dataset" / "split" / "test"
TRAINED_DIR = BASE_DIR / "trained_models"
MODEL_PATH = TRAINED_DIR / "skin_classifier.keras"
CLASSES_PATH = TRAINED_DIR / "class_names.json"
IMG_EXTS = {".jpg", ".jpeg", ".png", ".webp", ".bmp"}


def main():
    import tensorflow as tf
    from tensorflow.keras.applications.mobilenet_v2 import preprocess_input

    if not MODEL_PATH.exists() or not CLASSES_PATH.exists():
        raise FileNotFoundError("Trained model not found. Run `python -m app.ai.train` first.")

    meta = json.loads(CLASSES_PATH.read_text(encoding="utf-8"))
    raw_classes = meta["raw_classes"]
    img_size = tuple(meta.get("img_size", [224, 224]))
    model = tf.keras.models.load_model(MODEL_PATH)

    total = 0
    correct = 0
    print(f"Evaluating on: {SPLIT_TEST_DIR}")
    for idx, cls_name in enumerate(raw_classes):
        cls_dir = SPLIT_TEST_DIR / cls_name
        if not cls_dir.exists():
            continue
        for img_path in sorted(cls_dir.iterdir()):
            if not img_path.is_file() or img_path.suffix.lower() not in IMG_EXTS:
                continue
            with Image.open(img_path) as img:
                arr = np.asarray(img.convert("RGB").resize(img_size), dtype=np.float32)
            batch = preprocess_input(np.expand_dims(arr, axis=0))
            probs = model.predict(batch, verbose=0)[0]
            pred_idx = int(np.argmax(probs))
            total += 1
            if pred_idx == idx:
                correct += 1
            print(
                f"  [{cls_name}] {img_path.name} -> {raw_classes[pred_idx]} ({probs[pred_idx] * 100:.1f}%)"
            )

    if total:
        print(f"Test accuracy: {correct}/{total} ({correct / total * 100:.1f}%)")
    else:
        print("No test images found.")


if __name__ == "__main__":
    main()
