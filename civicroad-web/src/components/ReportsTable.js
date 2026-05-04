import { Link } from "react-router-dom";
import StatusBadge from "./StatusBadge";

function formatDate(dateValue) {
  if (!dateValue) return "—";

  const parsedDate = new Date(dateValue);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date invalide";
  }

  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsedDate);
}

function truncateText(text, maxLength = 90) {
  if (!text) return "Aucune description";
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength)}...`;
}

function ReportsTable({ reports = [] }) {
  if (!reports.length) {
    return (
      <div className="empty-state">
        Aucun signalement n’est disponible pour le moment. Les nouveaux incidents
        apparaîtront ici dès leur soumission.
      </div>
    );
  }

  return (
    <div className="table-card">
      <div className="table-scroll">
        <table className="reports-table">
          <thead>
            <tr>
              <th>Signalement</th>
              <th>Catégorie</th>
              <th>Statut</th>
              <th>Date de création</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {reports.map((report) => {
              const title = report.title || "Sans titre";
              const description = truncateText(report.description);
              const category =
                report.category_name || report.category || "Non catégorisé";
              const createdAt = report.created_at || report.createdAt;

              return (
                <tr key={report.id}>
                  <td>
                    <p className="table-title">{title}</p>
                    <p className="table-meta">{description}</p>
                  </td>

                  <td>{category}</td>

                  <td>
                    <StatusBadge status={report.status} />
                  </td>

                  <td>{formatDate(createdAt)}</td>

                  <td>
                    <Link className="table-link" to={`/reports/${report.id}`}>
                      Détail
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export { formatDate };
export default ReportsTable;