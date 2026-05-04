import { useEffect, useMemo, useState } from "react";
import { getFalseReports } from "../api/reports";
import { formatDate } from "../components/ReportsTable";
import { useAuth } from "../store/AuthContext";

function formatLocation(falseReport) {
  if (falseReport.address) {
    return falseReport.address;
  }

  if (falseReport.location) {
    return falseReport.location;
  }

  if (
    Number.isFinite(Number(falseReport.latitude)) &&
    Number.isFinite(Number(falseReport.longitude))
  ) {
    return `${Number(falseReport.latitude).toFixed(5)}, ${Number(
      falseReport.longitude
    ).toFixed(5)}`;
  }

  return falseReport.municipality || falseReport.city || "Localisation inconnue";
}

function FalseReportsPage() {
  const { user } = useAuth();

  const [falseReports, setFalseReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const municipalityLabel = user?.municipality || user?.city || "Agadir";

  useEffect(() => {
    let active = true;

    async function loadFalseReports() {
      setLoading(true);
      setError("");

      try {
        const data = await getFalseReports();

        if (active) {
          setFalseReports(Array.isArray(data) ? data : []);
        }
      } catch (requestError) {
        if (active) {
          setError(
            requestError?.response?.data?.message ||
              "Impossible de charger l’archive des faux signalements."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadFalseReports();

    return () => {
      active = false;
    };
  }, []);

  const archivedCount = useMemo(() => falseReports.length, [falseReports]);

  return (
    <div className="page-stack">
      <section className="page-header">
        <div className="page-header__copy">
          <h1 className="page-header__title">Faux signalements</h1>
          <p className="page-header__text">
            Archive des signalements classés comme faux dans la commune de{" "}
            <strong>{municipalityLabel}</strong>.
          </p>
        </div>
      </section>

      {!loading && !error ? (
        <section className="section-card">
          <div className="section-heading">
            <div>
              <h3 className="section-title">Archive de modération</h3>
              <p className="section-copy">
                {archivedCount} faux signalement(s) archivés dans cette commune.
              </p>
            </div>
          </div>
        </section>
      ) : null}

      {error ? <div className="error-banner">{error}</div> : null}

      {loading ? (
        <div className="loading-state">
          Chargement de l’archive des faux signalements...
        </div>
      ) : falseReports.length ? (
        <div className="table-card">
          <div className="table-scroll">
            <table className="reports-table">
              <thead>
                <tr>
                  <th>Signalement</th>
                  <th>Catégorie</th>
                  <th>Localisation</th>
                  <th>Date de création</th>
                  <th>Date d’archivage</th>
                </tr>
              </thead>
              <tbody>
                {falseReports.map((falseReport) => (
                  <tr key={falseReport.id}>
                    <td>
                      <p className="table-title">
                        {falseReport.title || "Signalement sans titre"}
                      </p>
                      <p className="table-meta">
                        {falseReport.description || "Aucune description"}
                      </p>
                    </td>
                    <td>
                      {falseReport.category_name ||
                        falseReport.category ||
                        "Non catégorisé"}
                    </td>
                    <td>{formatLocation(falseReport)}</td>
                    <td>
                      {formatDate(
                        falseReport.created_at || falseReport.createdAt
                      )}
                    </td>
                    <td>
                      {formatDate(
                        falseReport.deleted_at || falseReport.deletedAt
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="empty-state">
          Aucun faux signalement n’a encore été archivé pour cette commune.
        </div>
      )}
    </div>
  );
}

export default FalseReportsPage;