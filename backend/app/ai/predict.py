import json
import os
import threading
from pathlib import Path

# Suppress TensorFlow noise and unnecessary oneDNN startup overhead
os.environ.setdefault("TF_CPP_MIN_LOG_LEVEL", "3")
os.environ.setdefault("TF_ENABLE_ONEDNN_OPTS", "0")

# Lazy imports so server startup and login stay instant
np = None
tf = None

BASE_DIR = Path(__file__).resolve().parents[2]
TRAINED_DIR = BASE_DIR / "trained_models"
TFLITE_PATH = TRAINED_DIR / "skin_classifier.tflite"
MODEL_PATH = TRAINED_DIR / "skin_classifier.keras"
CLASSES_PATH = TRAINED_DIR / "class_names.json"

_interpreter = None
_input_details = None
_output_details = None
_model = None
_model_lock = threading.Lock()
_model_status = "idle"
_model_mode = None  # "tflite_classifier", "keras_classifier", or "feature_extractor"
_model_error = None
_model_mtime = None
_class_meta = None
_warmup_done = False


def _ensure_np_tf():
    global np, tf
    if np is None:
        import numpy
        np = numpy
    if tf is None:
        import tensorflow
        tf = tensorflow


def _mobilenet_v2_preprocess(array_float32):
    # Exact mathematical equivalent of tf.keras.applications.mobilenet_v2.preprocess_input
    return (array_float32 / 127.5) - 1.0


def get_model_status():
    return {
        "status": _model_status,
        "mode": _model_mode,
        "classes": _class_meta.get("display_names", []) if _class_meta else [],
        "error": _model_error,
        "warmup_done": _warmup_done,
    }


def _active_model_mtime():
    if TFLITE_PATH.exists():
        return ("tflite", TFLITE_PATH.stat().st_mtime)
    if MODEL_PATH.exists():
        return ("keras", MODEL_PATH.stat().st_mtime)
    return (None, None)


def _load_best_model():
    global _interpreter, _input_details, _output_details, _model
    global _model_mode, _model_mtime, _class_meta, _warmup_done

    _ensure_np_tf()

    # 1. Fastest path: quantized TFLite classifier (~0.25s per image on CPU)
    if TFLITE_PATH.exists() and CLASSES_PATH.exists():
        meta = json.loads(CLASSES_PATH.read_text(encoding="utf-8"))
        interpreter = tf.lite.Interpreter(model_path=str(TFLITE_PATH))
        interpreter.allocate_tensors()
        in_details = interpreter.get_input_details()[0]
        out_details = interpreter.get_output_details()[0]

        img_size = tuple(meta.get("img_size", [224, 224]))
        dummy = np.zeros((1, img_size[0], img_size[1], 3), dtype=np.float32)
        interpreter.set_tensor(in_details["index"], dummy)
        interpreter.invoke()

        _interpreter = interpreter
        _input_details = in_details
        _output_details = out_details
        _model = None
        _class_meta = meta
        _model_mode = "tflite_classifier"
        _model_mtime = ("tflite", TFLITE_PATH.stat().st_mtime)
        _warmup_done = True
        return

    # 2. Fallback: Keras classifier (strip augmentation layers if present)
    if MODEL_PATH.exists() and CLASSES_PATH.exists():
        meta = json.loads(CLASSES_PATH.read_text(encoding="utf-8"))
        raw_model = tf.keras.models.load_model(MODEL_PATH, compile=False)
        img_size = tuple(meta.get("img_size", [224, 224]))

        if any(layer.name == "data_augmentation" for layer in raw_model.layers):
            inp = tf.keras.Input(shape=(img_size[0], img_size[1], 3), dtype=tf.float32)
            x = inp
            for layer in raw_model.layers:
                if layer.name in ("image_input", "data_augmentation"):
                    continue
                x = layer(x)
            model = tf.keras.Model(inp, x)
        else:
            model = raw_model

        dummy = np.zeros((1, img_size[0], img_size[1], 3), dtype=np.float32)
        _ = model(dummy, training=False).numpy()

        _interpreter = None
        _model = model
        _class_meta = meta
        _model_mode = "keras_classifier"
        _model_mtime = ("keras", MODEL_PATH.stat().st_mtime)
        _warmup_done = True
        return

    # 3. Last fallback: MobileNetV2 ImageNet feature extractor
    from app.ai.model import load_model
    model = load_model()
    dummy = np.zeros((1, 224, 224, 3), dtype=np.float32)
    _ = model(dummy, training=False).numpy()

    _interpreter = None
    _model = model
    _class_meta = None
    _model_mode = "feature_extractor"
    _model_mtime = (None, None)
    _warmup_done = True


def _ensure_loaded():
    global _model_status, _model_error

    current_key = _active_model_mtime()
    has_loaded = _interpreter is not None or _model is not None
    if has_loaded and current_key == _model_mtime:
        return

    with _model_lock:
        current_key = _active_model_mtime()
        has_loaded = _interpreter is not None or _model is not None
        if has_loaded and current_key == _model_mtime:
            return

        _model_status = "loading"
        _model_error = None
        try:
            _load_best_model()
            _model_status = "ready"
        except Exception as exc:
            _model_status = "error"
            _model_error = str(exc)
            raise


def warmup_model_in_background():
    """Pre-load the TFLite/Keras inference engine in a background thread."""
    def _worker():
        try:
            _ensure_loaded()
        except Exception as e:
            print(f"Model warmup failed: {e}")

    thread = threading.Thread(target=_worker, name="model-warmup", daemon=True)
    thread.start()


def preprocess_image_fast(image_path, target_size=(224, 224)):
    from PIL import Image
    _ensure_np_tf()
    with Image.open(image_path) as raw:
        image = raw.convert("RGB").resize(target_size, Image.Resampling.BILINEAR)
    image_array = np.asarray(image, dtype=np.float32)
    image_array = np.expand_dims(image_array, axis=0)
    return _mobilenet_v2_preprocess(image_array)


def predict_image(image_path_or_array):
    from PIL import Image
    _ensure_np_tf()
    _ensure_loaded()

    img_size = tuple(_class_meta.get("img_size", [224, 224])) if _class_meta else (224, 224)

    if isinstance(image_path_or_array, (str, Path)):
        image_array = preprocess_image_fast(image_path_or_array, img_size)
    elif isinstance(image_path_or_array, Image.Image):
        image = image_path_or_array.convert("RGB").resize(img_size, Image.Resampling.BILINEAR)
        image_array = np.expand_dims(np.asarray(image, dtype=np.float32), axis=0)
        image_array = _mobilenet_v2_preprocess(image_array)
    else:
        image_array = image_path_or_array

    with _model_lock:
        if _model_mode == "tflite_classifier" and _interpreter is not None:
            _interpreter.set_tensor(_input_details["index"], image_array)
            _interpreter.invoke()
            output = _interpreter.get_tensor(_output_details["index"])
        else:
            output = _model(image_array, training=False).numpy()

    if _model_mode in ("tflite_classifier", "keras_classifier") and _class_meta:
        probs = output[0]
        raw_classes = _class_meta.get("raw_classes", [])
        display_names = _class_meta.get("display_names", raw_classes)

        ranked = []
        for idx, prob in enumerate(probs):
            raw_label = raw_classes[idx] if idx < len(raw_classes) else f"class_{idx}"
            label = display_names[idx] if idx < len(display_names) else raw_label
            ranked.append(
                {
                    "raw_label": raw_label,
                    "label": label,
                    "confidence": round(float(prob) * 100.0, 2),
                }
            )
        ranked.sort(key=lambda item: item["confidence"], reverse=True)

        return {
            "mode": "classifier",
            "predicted_condition": ranked[0]["label"],
            "predicted_raw_label": ranked[0]["raw_label"],
            "confidence": ranked[0]["confidence"],
            "predictions": ranked,
            "classes_supported": display_names,
        }

    return {
        "mode": "feature_extractor",
        "features": output,
    }
