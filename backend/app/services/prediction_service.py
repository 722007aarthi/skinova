from pathlib import Path
from app.ai.predict import predict_image


def get_prediction(image_path):
    """
    Get prediction for an image.
    Now accepts file path directly for faster processing.
    """
    try:
        # Pass file path directly - predict_image handles preprocessing
        output = predict_image(image_path)

        if output.get("mode") == "classifier":
            top_condition = output["predicted_condition"]
            confidence = output["confidence"]
            return {
                "status": "prediction_completed",
                "model": "MobileNetV2 (Trained Skin Classifier)",
                "predicted_condition": top_condition,
                "predicted_raw_label": output["predicted_raw_label"],
                "confidence": confidence,
                "predictions": output["predictions"],
                "classes_supported": output["classes_supported"],
                "message": (
                    f"Screening completed. Possible condition: {top_condition} "
                    f"({confidence:.1f}% confidence). This is informational screening "
                    f"support only — not a medical diagnosis."
                ),
            }

        features = output["features"]
        shape = [int(dim) for dim in features.shape]
        mean_activation = round(float(features.mean()), 4)
        max_activation = round(float(features.max()), 4)

        return {
            "status": "feature_extraction_completed",
            "model": "MobileNetV2 (ImageNet feature extractor)",
            "message": "Image feature extraction completed. No skin disease classifier is trained yet, so no diagnosis is generated.",
            "features_shape": shape,
            "feature_summary": {
                "mean_activation": mean_activation,
                "max_activation": max_activation,
            },
        }
    except Exception as exc:
        return {
            "status": "model_unavailable",
            "model": "MobileNetV2",
            "message": f"Image was uploaded but analysis could not run: {exc}",
            "features_shape": None,
            "feature_summary": None,
        }

