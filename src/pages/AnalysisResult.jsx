import { Link, useLocation } from "react-router-dom";
import {
  HeartPulse,
  ShieldCheck,
  FileText,
  Stethoscope,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
  CalendarDays,
  ScanFace,
  Activity
} from "lucide-react";

function AnalysisResult() {
  const location = useLocation();
  const patientData = location.state || {};
  const backendResult = patientData.backendResult;
  const aiResult = backendResult?.result;
  const isConnected = Boolean(backendResult && aiResult);
  const isPrediction = aiResult?.status === "prediction_completed";
  const isFeatureOnly = aiResult?.status === "feature_extraction_completed";

  return (
    <div className="result-page">
      {/* HEADER */}
      <header className="result-header">
        <Link to="/" className="analysis-logo">
          <HeartPulse size={29} />
          <h2>Skinova <span>AI</span></h2>
        </Link>

        <Link to="/dashboard" className="analysis-back">
          Back to Dashboard
        </Link>
      </header>

      {/* PAGE TITLE */}
      <section className="result-heading">
        <span>SKINOVA AI SCREENING</span>
        <h1>Screening Report</h1>
        <p>
          Review your submitted information and AI screening output.
        </p>
      </section>

      <main className="result-container">
        {/* STATUS */}
        <section className="result-status-card">
          <div className="result-status-icon">
            {isPrediction || isFeatureOnly ? (
              <CheckCircle2 size={30} />
            ) : (
              <AlertCircle size={30} />
            )}
          </div>

          <div>
            <span className="result-status-label">
              {isPrediction
                ? "AI SCREENING COMPLETED"
                : isFeatureOnly
                  ? "BACKEND CONNECTED"
                  : isConnected
                    ? "IMAGE RECEIVED"
                    : "NO REPORT SELECTED"}
            </span>

            <h2>
              {isPrediction
                ? `Possible Condition: ${aiResult.predicted_condition}`
                : isFeatureOnly
                  ? "Image Processing Completed"
                  : isConnected
                    ? "Uploaded — Model Unavailable"
                    : "Submit a Skin Screening First"}
            </h2>

            <p>
              {isConnected
                ? aiResult.message
                : "Submit an image from the Skin Analysis page to send it to the backend and view your screening output here."}
            </p>
          </div>
        </section>

        {/* PREDICTED CONDITION BREAKDOWN */}
        {isPrediction && (
          <section className="result-card prediction-highlight-card">
            <div className="result-card-heading">
              <Activity size={22} />
              <h2>Predicted Condition &amp; Confidence</h2>
            </div>

            <div className="prediction-top-box">
              <div>
                <span className="prediction-eyebrow">TOP MATCH</span>
                <h3>{aiResult.predicted_condition}</h3>
              </div>
              <div className="prediction-confidence-pill">
                {Number(aiResult.confidence).toFixed(1)}%
              </div>
            </div>

            {Array.isArray(aiResult.predictions) && aiResult.predictions.length > 0 && (
              <div className="prediction-bars">
                {aiResult.predictions.map((item) => (
                  <div className="prediction-bar-row" key={item.raw_label || item.label}>
                    <div className="prediction-bar-label">
                      <span>{item.label}</span>
                      <strong>{Number(item.confidence).toFixed(1)}%</strong>
                    </div>
                    <div className="prediction-bar-track">
                      <div
                        className={`prediction-bar-fill ${
                          item.label === aiResult.predicted_condition ? "top" : ""
                        }`}
                        style={{
                          width: `${Math.min(100, Math.max(0, Number(item.confidence)))}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {Array.isArray(aiResult.classes_supported) && aiResult.classes_supported.length > 0 && (
              <p className="prediction-supported-note">
                Model currently trained on {aiResult.classes_supported.length} classes:{" "}
                <strong>{aiResult.classes_supported.join(", ")}</strong>.
              </p>
            )}
          </section>
        )}

        {/* SUBMISSION DETAILS */}
        <section className="result-card">
          <div className="result-card-heading">
            <FileText size={22} />
            <h2>Your Submitted Information</h2>
          </div>

          <div className="result-details">
            <div>
              <span>Uploaded Image</span>
              <strong>
                {patientData.imageName || "No image details received"}
              </strong>
              {patientData.imagePreview && (
                <img
                  src={patientData.imagePreview}
                  alt="Submitted skin concern"
                  className="result-image"
                />
              )}
            </div>

            <div>
              <span>Preferred Language</span>
              <strong>{patientData.language || "Not provided"}</strong>
            </div>

            <div>
              <span>Symptom Duration</span>
              <strong>{patientData.duration || "Not provided"}</strong>
            </div>

            {backendResult?.report_id && (
              <div>
                <span>Report ID</span>
                <strong>{backendResult.report_id}</strong>
              </div>
            )}

            <div className="result-symptoms">
              <span>Symptoms Description</span>
              <p>
                {patientData.symptoms || "No symptom description received."}
              </p>
            </div>
          </div>
        </section>

        {/* MODEL DETAILS */}
        <section className="result-card">
          <div className="result-card-heading">
            <ScanFace size={22} />
            <h2>AI Model Details</h2>
          </div>

          {isConnected ? (
            <div className="result-details">
              <div>
                <span>Model</span>
                <strong>{aiResult.model}</strong>
              </div>

              <div>
                <span>Status</span>
                <strong>{aiResult.status}</strong>
              </div>

              {aiResult.features_shape && (
                <div>
                  <span>Extracted Feature Shape</span>
                  <strong>{aiResult.features_shape.join(" × ")}</strong>
                </div>
              )}

              {aiResult.feature_summary && (
                <div>
                  <span>Activation Summary</span>
                  <strong>
                    Mean: {aiResult.feature_summary.mean_activation} · Max: {aiResult.feature_summary.max_activation}
                  </strong>
                </div>
              )}

              <div className="result-symptoms">
                <span>Backend Message</span>
                <p>{aiResult.message}</p>
              </div>
            </div>
          ) : (
            <div className="result-placeholder">
              <ScanFace size={42} />
              <h3>Screening results will appear here</h3>
              <p>
                Upload a skin image from the Skin Analysis page to receive
                backend screening predictions here.
              </p>
              <span>Ready for screening submission</span>
            </div>
          )}
        </section>

        {/* MEDICAL GUIDANCE */}
        <section className="result-guidance">
          <ShieldCheck size={24} />

          <div>
            <h3>Important Health Information</h3>

            <p>
              Skinova AI is designed to provide informational screening support,
              not a medical diagnosis. Accuracy depends on the training dataset,
              lighting, and image quality. Please consult a qualified
              dermatologist for assessment and treatment.
            </p>
          </div>
        </section>

        {/* NEXT ACTIONS */}
        <section className="result-next-actions">
          <h2>What would you like to do next?</h2>

          <div className="result-action-grid">
            <Link to="/analysis" className="result-action-card">
              <ScanFace size={23} />
              <h3>New Skin Screening</h3>
              <p>Submit another skin concern.</p>
            </Link>

            <Link to="/doctors" className="result-action-card">
              <Stethoscope size={23} />
              <h3>Find a Dermatologist</h3>
              <p>Explore nearby skin specialists.</p>
            </Link>

            <Link to="/dashboard" className="result-action-card">
              <CalendarDays size={23} />
              <h3>Patient Dashboard</h3>
              <p>Return to your dashboard.</p>
            </Link>
          </div>
        </section>

        <Link to="/dashboard" className="result-back-link">
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>
      </main>
    </div>
  );
}

export default AnalysisResult;
