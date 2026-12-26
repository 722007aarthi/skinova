

import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  HeartPulse,
  Upload,
  Image,
  X,
  ScanFace,
  ShieldCheck,
  ArrowRight,
  FileImage
} from "lucide-react";
import { api } from "../services/api";

function SkinAnalysis() {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [symptoms, setSymptoms] = useState("");
  const [language, setLanguage] = useState("English");
  const [duration, setDuration] = useState("");
  const [consent, setConsent] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [modelStatus, setModelStatus] = useState("idle");

  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    let pollId = null;

    async function triggerWarmup() {
      try {
        const res = await api.warmupModel();
        if (!active) return;
        setModelStatus(res?.status || "loading");
        if (res?.status !== "ready" && res?.status !== "error") {
          pollId = setInterval(async () => {
            try {
              const health = await api.health();
              const next = health?.ai_model?.status || "loading";
              if (!active) return;
              setModelStatus(next);
              if (next === "ready" || next === "error") {
                clearInterval(pollId);
              }
            } catch {
              // ignore transient poll errors
            }
          }, 2500);
        }
      } catch {
        // ignore warmup failure; analyze will report clearly
      }
    }

    triggerWarmup();
    return () => {
      active = false;
      if (pollId) clearInterval(pollId);
    };
  }, []);

  function handleImage(e) {
    const file = e.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("Please select a valid image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Image size must be less than 5 MB.");
      return;
    }

    setImage(file);
    setPreview(URL.createObjectURL(file));
    setMessage("");
  }

  function removeImage() {
    if (preview) {
      URL.revokeObjectURL(preview);
    }

    setImage(null);
    setPreview("");
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!image) {
      setMessage("Please upload a skin image.");
      return;
    }

    if (!consent) {
      setMessage("Please confirm your consent.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const formData = new FormData();
      formData.append("file", image);
      formData.append("symptoms", symptoms);
      formData.append("language", language);
      formData.append("duration", duration);

      const data = await api.analyzeSkin(formData);

      navigate("/results", {
        state: {
          imageName: image.name,
          imagePreview: preview,
          symptoms,
          language,
          duration,
          backendResult: data,
          screeningStatus: data.result?.status || "feature_extraction_completed"
        }
      });

    } catch (error) {
      setMessage(
        "Backend connection failed: " + error.message
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="analysis-page">

      <header className="analysis-header">
        <Link to="/" className="analysis-logo">
          <HeartPulse size={29} />
          <h2>Skinova <span>AI</span></h2>
        </Link>

        <Link to="/dashboard" className="analysis-back">
          ← Back to Dashboard
        </Link>
      </header>

      <section className="analysis-heading">
        <span>AI-ASSISTED SKIN SCREENING</span>
        <h1>Understand Your Skin Better</h1>
        <p>
          Upload an image and describe your symptoms to
          begin your skin health screening.
        </p>
        {modelStatus === "loading" && (
          <p className="analysis-note" style={{ color: "#0f766e", marginTop: "8px", fontSize: "0.9rem" }}>
            Preparing AI model in the background so your scan runs fast...
          </p>
        )}
        {modelStatus === "ready" && (
          <p className="analysis-note" style={{ color: "#0f766e", marginTop: "8px", fontSize: "0.9rem" }}>
            AI model ready — analysis will run fast.
          </p>
        )}
      </section>

      <form className="analysis-form" onSubmit={handleSubmit}>

        <section className="analysis-card">

          <div className="analysis-card-title">
            <div className="analysis-icon">
              <Image size={22} />
            </div>

            <div>
              <h2>Upload Skin Image</h2>
              <p>Upload a clear photograph of the affected area.</p>
            </div>
          </div>

          {!preview ? (
            <label className="upload-area">
              <div className="upload-icon">
                <Upload size={32} />
              </div>

              <h3>Choose an image to upload</h3>
              <p>Drag your image here or browse files</p>
              <span>JPG, JPEG, PNG · Maximum 5 MB</span>

              <input
                type="file"
                accept="image/png,image/jpeg,image/jpg"
                onChange={handleImage}
              />
            </label>
          ) : (
            <div className="image-preview">
              <img src={preview} alt="Uploaded skin concern" />

              <div className="image-preview-info">
                <FileImage size={20} />
                <span>{image.name}</span>
              </div>

              <button
                type="button"
                className="remove-image"
                onClick={removeImage}
              >
                <X size={18} /> Remove Image
              </button>
            </div>
          )}

          <p className="upload-note">
            <ShieldCheck size={16} />
            Upload only an image you have permission to share.
          </p>
        </section>

        <section className="analysis-card">

          <div className="analysis-card-title">
            <div className="analysis-icon">
              <ScanFace size={22} />
            </div>

            <div>
              <h2>Describe Your Symptoms</h2>
              <p>Tell us about your skin concern.</p>
            </div>
          </div>

          <label className="analysis-label">
            Preferred Language
          </label>

          <select
            className="analysis-select"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
          >
            <option value="English">English</option>
            <option value="Tamil">தமிழ் (Tamil)</option>
          </select>

          <label className="analysis-label">
            Describe your symptoms
          </label>

          <textarea
            className="symptom-textarea"
            placeholder={
              language === "Tamil"
                ? "உங்கள் தோல் பிரச்சினையை இங்கே விவரிக்கவும்..."
                : "Example: I have redness, itching and small bumps on my skin..."
            }
            value={symptoms}
            onChange={(e) => setSymptoms(e.target.value)}
            required
            rows={5}
          />

          <label className="analysis-label">
            How long have you experienced this concern?
          </label>

          <select
            className="analysis-select"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            required
          >
            <option value="">Select duration</option>
            <option value="Less than a week">Less than a week</option>
            <option value="1–4 weeks">1–4 weeks</option>
            <option value="1–6 months">1–6 months</option>
            <option value="More than 6 months">More than 6 months</option>
          </select>

        </section>

        <section className="analysis-consent">
          <input
            type="checkbox"
            id="analysis-consent"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
          />

          <label htmlFor="analysis-consent">
            I understand that my image and symptom information
            will be used for this screening request. I agree to
            submit this information for AI-assisted analysis.
          </label>
        </section>

        {message && (
          <p className="analysis-message">{message}</p>
        )}

        <button
          type="submit"
          className="analysis-submit"
          disabled={loading}
        >
          {loading ? "Uploading & Analyzing..." : "Submit for AI Screening"}
          {!loading && <ArrowRight size={18} />}
        </button>

        {loading && (
          <p className="analysis-note" style={{ textAlign: "center", fontSize: "0.9rem", opacity: 0.85 }}>
            Your image is being processed by the backend. If the server just started, the first scan can take a moment while the AI model warms up.
          </p>
        )}

        <p className="analysis-disclaimer">
          <ShieldCheck size={17} />
          This tool provides informational screening support only.
          It does not diagnose skin conditions or replace a dermatologist.
        </p>

      </form>
    </div>
  );
}

export default SkinAnalysis;
