import { useEffect, useMemo, useState } from "react";
import { getReports } from "../api/reports";
import ReportsTable from "../components/ReportsTable";
import { useAuth } from "../store/AuthContext";

function ReportsPage() {
  const { user } = useAuth();

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("Tous");

  const municipalityLabel = user?.municipality || user?.city || "Agadir";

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
              "Impossible de charger la liste des signalements."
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

  const filteredReports = useMemo(() => {
    return reports.filter((report) => {
      const reportTitle = report.title?.toLowerCase() || "";
      const reportCategory =
        report.category_name?.toLowerCase() ||
        report.category?.toLowerCase() ||
        "";
      const reportAddress =
        report.address?.toLowerCase() ||
        report.location?.toLowerCase() ||
        report.street?.toLowerCase() ||
        "";

      const normalizedStatus = report.status || "";

      const matchesSearch =
        !searchTerm ||
        reportTitle.includes(searchTerm.toLowerCase()) ||
        reportCategory.includes(searchTerm.toLowerCase()) ||
        reportAddress.includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === "Tous" ||
        normalizedStatus === statusFilter ||
        (statusFilter === "En attente" &&
          (normalizedStatus === "pending" || normalizedStatus === "En attente")) ||
        (statusFilter === "En cours" &&
          (normalizedStatus === "in_progress" ||
            normalizedStatus === "En cours")) ||
        (statusFilter === "Résolu" &&
          (normalizedStatus === "resolved" || normalizedStatus === "Résolu"));

      return matchesSearch && matchesStatus;
    });
  }, [reports, searchTerm, statusFilter]);

  return (
    <div className="page-stack">
      <section className="page-header">
        <div className="page-header__copy">
          <h1 className="page-header__title">Gestion des signalements</h1>
          <p className="page-header__text">
            Liste complète des incidents urbains déclarés dans la commune de{" "}
            <strong>{municipalityLabel}</strong>.
          </p>
        </div>
      </section>

      <section className="section-card">
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "2fr 1fr",
            gap: "16px",
            alignItems: "end",
          }}
        >
          <label className="field-label">
            <span>Recherche</span>
            <input
              className="field-input"
              type="text"
              placeholder="Rechercher par titre, catégorie ou adresse..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </label>

          <label className="field-label">
            <span>Statut</span>
            <select
              className="field-input"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="Tous">Tous</option>
              <option value="En attente">En attente</option>
              <option value="En cours">En cours</option>
              <option value="Résolu">Résolu</option>
            </select>
          </label>
        </div>

        <div
          style={{
            marginTop: "14px",
            fontSize: "14px",
            color: "#475569",
            fontWeight: 500,
          }}
        >
          {filteredReports.length} signalement(s) affiché(s)
        </div>
      </section>

      {error ? <div className="error-banner">{error}</div> : null}

      {loading ? (
        <div className="loading-state">Chargement des signalements...</div>
      ) : filteredReports.length ? (
        <ReportsTable reports={filteredReports} />
      ) : (
        <div className="empty-state">
          Aucun signalement ne correspond aux critères sélectionnés.
        </div>
      )}
    </div>
  );
}

export default ReportsPage;