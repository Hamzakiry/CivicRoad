import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getReports } from "../api/reports";
import ReportsTable from "../components/ReportsTable";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../store/AuthContext";

function DashboardPage() {
  const { user } = useAuth();

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const municipalityLabel = user?.municipality || user?.city || "Agadir";
  const userName =
    [user?.first_name, user?.last_name].filter(Boolean).join(" ") ||
    user?.email ||
    "Administrateur";

  useEffect(() => {
    let active = true;

    async function loadReports() {
      setLoading(true);
      setError("");

      try {
        const data = await getReports();

        if (active) {
          setReports(Array.isArray(data) ? data : []);
        }
      } catch (requestError) {
        if (active) {
          setError(
            requestError?.response?.data?.message ||
              "Impossible de charger les signalements du tableau de bord."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadReports();

    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const pendingReports = reports.filter(
      (report) => report.status === "pending" || report.status === "En attente"
    );

    const inProgressReports = reports.filter(
      (report) =>
        report.status === "in_progress" || report.status === "En cours"
    );

    const resolvedReports = reports.filter(
      (report) => report.status === "resolved" || report.status === "Résolu"
    );

    const falseReports = reports.filter(
      (report) => report.status === "false" || report.isFalseReport === true
    );

    const resolutionRate =
      reports.length > 0
        ? Math.round((resolvedReports.length / reports.length) * 100)
        : 0;

    return {
      total: reports.length,
      pending: pendingReports.length,
      inProgress: inProgressReports.length,
      resolved: resolvedReports.length,
      falseReports: falseReports.length,
      resolutionRate,
      pendingReports,
      inProgressReports,
      resolvedReports,
    };
  }, [reports]);

  const latestReports = useMemo(() => reports.slice(0, 5), [reports]);

  const priorityReports = useMemo(() => {
    return [...stats.pendingReports].slice(0, 4);
  }, [stats.pendingReports]);

  return (
    <div className="page-stack">
      <section className="dashboard-hero">
        <div className="dashboard-hero__content">
          <p className="dashboard-hero__eyebrow">Municipality Operations Board</p>
          <h1 className="dashboard-hero__title">
            Supervisez les incidents urbains de {municipalityLabel}
          </h1>
          <p className="dashboard-hero__text">
            Suivez les signalements citoyens, identifiez les priorités terrain
            et pilotez le traitement opérationnel depuis une seule interface.
          </p>

          <div className="dashboard-hero__actions">
            <Link className="button" to="/reports">
              Voir tous les signalements
            </Link>
            <Link className="ghost-button" to="/map">
              Ouvrir la carte
            </Link>
          </div>
        </div>

        <div className="dashboard-hero__panel">
          <p className="dashboard-hero__panel-label">Session active</p>
          <p className="dashboard-hero__panel-value">{userName}</p>
          <p className="dashboard-hero__panel-meta">
            Commune gérée : {municipalityLabel}
          </p>

          <div className="dashboard-hero__mini-grid">
            <div className="mini-stat">
              <span className="mini-stat__label">Résolution</span>
              <strong className="mini-stat__value">
                {stats.resolutionRate}%
              </strong>
            </div>
            <div className="mini-stat">
              <span className="mini-stat__label">Prioritaires</span>
              <strong className="mini-stat__value">{stats.pending}</strong>
            </div>
          </div>
        </div>
      </section>

      <section className="dashboard-grid">
        <article className="stat-card stat-card--primary">
          <div className="stat-card__top">
            <p className="stat-card__label">Total des signalements</p>
            <span className="stat-card__icon">📍</span>
          </div>
          <p className="stat-card__value">{stats.total}</p>
          <p className="stat-card__hint">
            Volume total des incidents enregistrés sur la plateforme.
          </p>
        </article>

        <article className="stat-card stat-card--warning">
          <div className="stat-card__top">
            <p className="stat-card__label">En attente</p>
            <span className="stat-card__icon">⏳</span>
          </div>
          <p className="stat-card__value">{stats.pending}</p>
          <p className="stat-card__hint">
            Signalements à traiter par les services compétents.
          </p>
        </article>

        <article className="stat-card stat-card--info">
          <div className="stat-card__top">
            <p className="stat-card__label">En cours</p>
            <span className="stat-card__icon">🛠️</span>
          </div>
          <p className="stat-card__value">{stats.inProgress}</p>
          <p className="stat-card__hint">
            Incidents déjà pris en charge et suivis par les équipes.
          </p>
        </article>

        <article className="stat-card stat-card--success">
          <div className="stat-card__top">
            <p className="stat-card__label">Résolus</p>
            <span className="stat-card__icon">✅</span>
          </div>
          <p className="stat-card__value">{stats.resolved}</p>
          <p className="stat-card__hint">
            Signalements clôturés avec intervention achevée.
          </p>
        </article>
      </section>

      <section className="dashboard-summary-grid">
        <article className="section-card summary-card">
          <div className="section-heading">
            <div>
              <h3 className="section-title">Résumé opérationnel</h3>
              <p className="section-copy">
                Lecture rapide de la situation actuelle dans {municipalityLabel}.
              </p>
            </div>
          </div>

          <div className="summary-list">
            <div className="summary-item">
              <span className="summary-item__dot summary-item__dot--warning" />
              <div>
                <p className="summary-item__title">Signalements en attente</p>
                <p className="summary-item__text">
                  {stats.pending} dossier(s) nécessitent une première action.
                </p>
              </div>
            </div>

            <div className="summary-item">
              <span className="summary-item__dot summary-item__dot--info" />
              <div>
                <p className="summary-item__title">Interventions en cours</p>
                <p className="summary-item__text">
                  {stats.inProgress} incident(s) sont déjà en traitement.
                </p>
              </div>
            </div>

            <div className="summary-item">
              <span className="summary-item__dot summary-item__dot--success" />
              <div>
                <p className="summary-item__title">Taux de résolution</p>
                <p className="summary-item__text">
                  {stats.resolutionRate}% des signalements sont résolus.
                </p>
              </div>
            </div>
          </div>
        </article>

        <article className="section-card summary-card">
          <div className="section-heading">
            <div>
              <h3 className="section-title">Qualité de la base</h3>
              <p className="section-copy">
                Indicateurs utiles pour le suivi administratif.
              </p>
            </div>
          </div>

          <div className="quality-grid">
            <div className="quality-card">
              <p className="quality-card__label">Signalements archivés</p>
              <p className="quality-card__value">{stats.falseReports}</p>
            </div>
            <div className="quality-card">
              <p className="quality-card__label">Derniers incidents visibles</p>
              <p className="quality-card__value">{latestReports.length}</p>
            </div>
          </div>
        </article>
      </section>

      {error ? <div className="error-banner">{error}</div> : null}

      {loading ? (
        <div className="loading-state">
          Chargement des données du tableau de bord...
        </div>
      ) : null}

      {!loading && !error ? (
        <section className="dashboard-columns">
          <div className="section-card">
            <div className="section-heading">
              <div>
                <h3 className="section-title">Signalements récents</h3>
                <p className="section-copy">
                  Derniers incidents remontés dans {municipalityLabel}.
                </p>
              </div>

              <Link className="button" to="/reports">
                Ouvrir la liste complète
              </Link>
            </div>

            {latestReports.length ? (
              <ReportsTable reports={latestReports} />
            ) : (
              <div className="empty-state">
                Aucun signalement disponible pour le moment.
              </div>
            )}
          </div>

          <div className="section-card">
            <div className="section-heading">
              <div>
                <h3 className="section-title">Priorité immédiate</h3>
                <p className="section-copy">
                  Incidents nécessitant une attention rapide des services
                  communaux.
                </p>
              </div>
            </div>

            <div className="focus-list">
              {priorityReports.length ? (
                priorityReports.map((report) => (
                  <Link
                    className="focus-item"
                    key={report.id}
                    to={`/reports/${report.id}`}
                  >
                    <div className="focus-item__copy">
                      <p className="focus-item__title">
                        {report.title || "Signalement sans titre"}
                      </p>
                      <p className="focus-item__meta">
                        {report.category_name ||
                          report.category ||
                          "Non catégorisé"}
                      </p>
                    </div>
                    <StatusBadge status={report.status} />
                  </Link>
                ))
              ) : (
                <div className="empty-state">
                  Aucun signalement prioritaire en attente actuellement.
                </div>
              )}
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}

export default DashboardPage;