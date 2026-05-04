import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getAssetUrl } from "../api/client";
import {
  getReport,
  markReportAsFalse,
  updateReportStatus,
} from "../api/reports";
import ReportMap from "../components/ReportMap";
import { formatDate } from "../components/ReportsTable";
import StatusBadge, { formatStatusLabel } from "../components/StatusBadge";

const STATUS_OPTIONS = ["pending", "in_progress", "resolved"];

function ReportDetailPage() {
  const { reportId } = useParams();
  const navigate = useNavigate();

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusLoading, setStatusLoading] = useState("");
  const [falseReportLoading, setFalseReportLoading] = useState(false);
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadReport() {
      setLoading(true);
      setError("");

      try {
        const data = await getReport(reportId);

        if (active) {
          setReport(data);
        }
      } catch (requestError) {
        if (active) {
          setError(
            requestError?.response?.data?.message ||
              "Impossible de charger le détail du signalement."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadReport();

    return () => {
      active = false;
    };
  }, [reportId]);

  async function handleStatusChange(nextStatus) {
    if (!report || nextStatus === report.status) {
      return;
    }

    setStatusLoading(nextStatus);
    setError("");

    try {
      const updatedReport = await updateReportStatus(report.id, nextStatus);
      setReport(updatedReport);
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          "Impossible de mettre à jour le statut."
      );
    } finally {
      setStatusLoading("");
    }
  }

  async function handleMarkFalseReport() {
    if (!report || falseReportLoading) {
      return;
    }

    const confirmed = window.confirm(
      "Voulez-vous vraiment classer ce signalement comme faux signalement ?"
    );

    if (!confirmed) {
      return;
    }

    setFalseReportLoading(true);
    setError("");

    try {
      await markReportAsFalse(report.id);
      navigate("/false-reports");
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          "Impossible d’archiver ce faux signalement pour le moment."
      );
      setFalseReportLoading(false);
    }
  }

  if (loading) {
    return <div className="loading-state">Chargement du détail du signalement...</div>;
  }

  if (error && !report) {
    return <div className="error-banner">{error}</div>;
  }

  if (!report) {
    return (
      <div className="empty-state">
        Ce signalement est introuvable.
      </div>
    );
  }

  const reportImageUrl = getAssetUrl(report.image_url || report.imageUrl);

  return (
    <div className="page-stack">
      <section className="page-header">
        <div className="page-header__copy">
          <h1 className="page-header__title">Détail du signalement</h1>
          <p className="page-header__text">
            Consultez l’incident, vérifiez sa localisation et mettez à jour son
            traitement.
          </p>
        </div>

        <Link className="ghost-button" to="/reports">
          Retour à la liste
        </Link>
      </section>

      {error ? <div className="error-banner">{error}</div> : null}

      <section className="detail-layout">
        <article className="detail-card">
          <StatusBadge status={report.status} />

          <h2 className="detail-card__title">
            {report.title || "Signalement sans titre"}
          </h2>

          <div className="detail-card__meta">
            <span>{report.category_name || report.category || "Non catégorisé"}</span>
            <span>{formatDate(report.created_at || report.createdAt)}</span>
          </div>

          <p className="detail-card__description">
            {report.description || "Aucune description fournie."}
          </p>

          {reportImageUrl ? (
            <button
              className="image-preview-button"
              onClick={() => setImageModalOpen(true)}
              type="button"
            >
              <img
                alt={report.title || "Image du signalement"}
                className="report-image"
                src={reportImageUrl}
              />
            </button>
          ) : (
            <div className="empty-state">
              Aucune image n’a été jointe à ce signalement.
            </div>
          )}

          <div className="detail-grid">
            <div className="detail-item">
              <span className="detail-item__label">Commune</span>
              <span className="detail-item__value">
                {report.municipality || report.city || "Non attribuée"}
              </span>
            </div>

            <div className="detail-item">
              <span className="detail-item__label">Catégorie</span>
              <span className="detail-item__value">
                {report.category_name || report.category || "Non catégorisé"}
              </span>
            </div>

            <div className="detail-item">
              <span className="detail-item__label">Statut actuel</span>
              <span className="detail-item__value">
                {formatStatusLabel(report.status)}
              </span>
            </div>

            <div className="detail-item">
              <span className="detail-item__label">Adresse / zone</span>
              <span className="detail-item__value">
                {report.address || report.location || report.street || "Non précisée"}
              </span>
            </div>
          </div>
        </article>

        <aside className="page-stack">
          <section className="status-card">
            <div className="section-heading">
              <div>
                <h3 className="section-title">Mettre à jour le statut</h3>
                <p className="section-copy">
                  Faites avancer le signalement dans le workflow communal.
                </p>
              </div>
            </div>

            <div className="status-controls">
              {STATUS_OPTIONS.map((status) => (
                <button
                  key={status}
                  className={
                    status === report.status
                      ? "status-button is-active"
                      : "status-button"
                  }
                  disabled={Boolean(statusLoading)}
                  onClick={() => handleStatusChange(status)}
                  type="button"
                >
                  {statusLoading === status
                    ? "Enregistrement..."
                    : formatStatusLabel(status)}
                </button>
              ))}
            </div>
          </section>

          <section className="status-card">
            <div className="section-heading">
              <div>
                <h3 className="section-title">Modération</h3>
                <p className="section-copy">
                  Archivez les faux signalements pour garder une file active plus fiable.
                </p>
              </div>
            </div>

            <div className="detail-actions">
              <button
                className="danger-button"
                disabled={falseReportLoading}
                onClick={handleMarkFalseReport}
                type="button"
              >
                {falseReportLoading
                  ? "Archivage..."
                  : "Marquer comme faux signalement"}
              </button>
            </div>
          </section>

          <section className="section-card">
            <div className="section-heading">
              <div>
                <h3 className="section-title">Localisation</h3>
                <p className="section-copy">
                  Position cartographique du signalement.
                </p>
              </div>
            </div>

            <ReportMap compact reports={[report]} />
          </section>
        </aside>
      </section>

      {imageModalOpen && reportImageUrl ? (
        <div
          className="image-modal"
          onClick={() => setImageModalOpen(false)}
          role="presentation"
        >
          <div
            className="image-modal__panel"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Image du signalement en grand format"
          >
            <button
              className="image-modal__close"
              onClick={() => setImageModalOpen(false)}
              type="button"
            >
              Fermer
            </button>

            <img
              alt={report.title || "Image du signalement"}
              className="image-modal__image"
              src={reportImageUrl}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default ReportDetailPage;