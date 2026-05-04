import { useEffect, useMemo, useState } from "react";
import { getMapReports } from "../api/reports";
import ReportMap from "../components/ReportMap";
import { useAuth } from "../store/AuthContext";

function MapPage() {
  const { user } = useAuth();

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const municipalityLabel = user?.municipality || user?.city || "Agadir";

  useEffect(() => {
    let active = true;

    async function loadReports() {
      setLoading(true);
      setError("");

      try {
        const data = await getMapReports();

        if (active) {
          setReports(Array.isArray(data) ? data : []);
        }
      } catch (requestError) {
        if (active) {
          setError(
            requestError?.response?.data?.message ||
              "Impossible de charger les données cartographiques."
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

  const validReportsCount = useMemo(() => {
    return reports.filter((report) => {
      const lat = Number(report.latitude);
      const lng = Number(report.longitude);
      return Number.isFinite(lat) && Number.isFinite(lng);
    }).length;
  }, [reports]);

  return (
    <div className="page-stack">
      <section className="page-header">
        <div className="page-header__copy">
          <h1 className="page-header__title">Carte des signalements</h1>
          <p className="page-header__text">
            Vue géographique des incidents urbains déclarés dans la commune de{" "}
            <strong>{municipalityLabel}</strong>.
          </p>
        </div>
      </section>

      {!loading && !error ? (
        <section className="section-card">
          <div className="section-heading">
            <div>
              <h3 className="section-title">Vue cartographique</h3>
              <p className="section-copy">
                {validReportsCount} signalement(s) avec coordonnées valides sont
                actuellement affichés sur la carte.
              </p>
            </div>
          </div>
        </section>
      ) : null}

      {error ? <div className="error-banner">{error}</div> : null}

      {loading ? (
        <div className="loading-state">
          Chargement des marqueurs cartographiques...
        </div>
      ) : (
        <ReportMap reports={reports} />
      )}
    </div>
  );
}

export default MapPage;