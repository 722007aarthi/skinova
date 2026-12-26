import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  HeartPulse,
  ArrowLeft,
  FileText,
  Calendar,
  Clock,
  ChevronRight,
  AlertCircle,
  CheckCircle,
  Activity,
  Loader2,
} from "lucide-react";
import { api, getAuthToken, clearAuthSession } from "../services/api";

function MyReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const token = getAuthToken();

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }
    fetchReports();
  }, [token, navigate]);

  async function fetchReports() {
    setLoading(true);
    setError("");
    try {
      const data = await api.getAnalysisHistory();
      setReports(data.reports || []);
    } catch (err) {
      setError(err.message || "Failed to load reports");
      if (err.message?.includes("401") || err.message?.includes("authentication")) {
        clearAuthSession();
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  }

  function formatDate(dateStr) {
    if (!dateStr) return "N/A";
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateStr;
    }
  }

  function getStatusBadge(result) {
    if (!result) return { label: "Unknown", className: "unknown" };
    if (result.status === "prediction_completed") {
      return { label: "Completed", className: "completed" };
    }
    if (result.status === "feature_extraction_completed") {
      return { label: "Processed", className: "processed" };
    }
    return { label: "Pending", className: "pending" };
  }

  function viewReportDetails(report) {
    navigate("/results", {
      state: {
        imageName: report.image_name,
        symptoms: report.symptoms,
        language: report.language,
        duration: report.duration,
        backendResult: { result: report.result, report_id: report.id },
      },
    });
  }

  return (
    <div className="my-reports-page">
      {/* Header */}
      <header className="reports-header">
        <Link to="/" className="reports-logo">
          <HeartPulse size={28} />
          <h2>
            Skinova <span>AI</span>
          </h2>
        </Link>
        <Link to="/dashboard" className="reports-back">
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>
      </header>

      {/* Content */}
      <main className="reports-container">
        <div className="reports-heading">
          <span>YOUR SCREENING HISTORY</span>
          <h1>My Reports</h1>
          <p>View all your previous skin screening results and analysis details.</p>
        </div>

        {loading ? (
          <div className="reports-loading">
            <Loader2 size={32} className="spin-icon" />
            <p>Loading your reports...</p>
          </div>
        ) : error ? (
          <div className="reports-error">
            <AlertCircle size={32} />
            <h3>Failed to Load Reports</h3>
            <p>{error}</p>
            <button onClick={fetchReports}>Try Again</button>
          </div>
        ) : reports.length === 0 ? (
          <div className="reports-empty">
            <FileText size={48} />
            <h3>No Reports Yet</h3>
            <p>
              You haven't submitted any skin screening requests yet. Start your first
              analysis to see results here.
            </p>
            <Link to="/analysis" className="start-analysis-btn">
              Start Skin Analysis
            </Link>
          </div>
        ) : (
          <div className="reports-list">
            {reports.map((report) => {
              const status = getStatusBadge(report.result);
              const isPrediction = report.result?.status === "prediction_completed";

              return (
                <div
                  key={report.id}
                  className="report-card"
                  onClick={() => viewReportDetails(report)}
                >
                  <div className="report-card-header">
                    <div className="report-icon">
                      <Activity size={22} />
                    </div>
                    <div className="report-title">
                      <h3>{report.image_name || "Skin Image"}</h3>
                      <span className={`status-badge ${status.className}`}>
                        {status.label}
                      </span>
                    </div>
                    <ChevronRight size={20} className="report-chevron" />
                  </div>

                  {isPrediction && (
                    <div className="report-prediction">
                      <div className="prediction-label">Predicted Condition</div>
                      <div className="prediction-value">
                        <strong>{report.result.predicted_condition}</strong>
                        <span className="confidence">
                          {Number(report.result.confidence).toFixed(1)}% confidence
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="report-details">
                    <div className="report-detail">
                      <Calendar size={14} />
                      <span>{formatDate(report.created_at)}</span>
                    </div>
                    <div className="report-detail">
                      <Clock size={14} />
                      <span>{report.duration || "Duration not specified"}</span>
                    </div>
                  </div>

                  {report.symptoms && (
                    <div className="report-symptoms">
                      <span>Symptoms:</span>
                      <p>{report.symptoms}</p>
                    </div>
                  )}

                  {isPrediction && Array.isArray(report.result.predictions) && (
                    <div className="report-conditions">
                      {report.result.predictions.slice(0, 3).map((pred) => (
                        <div key={pred.raw_label} className="condition-bar">
                          <div className="condition-label">
                            <span>{pred.label}</span>
                            <span>{Number(pred.confidence).toFixed(1)}%</span>
                          </div>
                          <div className="condition-track">
                            <div
                              className={`condition-fill ${
                                pred.label === report.result.predicted_condition
                                  ? "top"
                                  : ""
                              }`}
                              style={{
                                width: `${Math.min(100, pred.confidence)}%`,
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="report-action">
                    <span>Click to view full details</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Disclaimer */}
        <div className="reports-disclaimer">
          <AlertCircle size={18} />
          <p>
            Skinova AI provides informational screening support, not a medical diagnosis.
            Always consult a qualified dermatologist for medical advice.
          </p>
        </div>
      </main>
    </div>
  );
}

export default MyReports;
