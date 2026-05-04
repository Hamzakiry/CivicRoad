const STATUS_CONFIG = {
  pending: {
    label: "En attente",
    className: "pending",
  },
  in_progress: {
    label: "En cours",
    className: "in-progress",
  },
  resolved: {
    label: "Résolu",
    className: "resolved",
  },
  false: {
    label: "Faux signalement",
    className: "false",
  },

  // Compatibilité si le backend renvoie déjà des labels français
  "En attente": {
    label: "En attente",
    className: "pending",
  },
  "En cours": {
    label: "En cours",
    className: "in-progress",
  },
  "Résolu": {
    label: "Résolu",
    className: "resolved",
  },
  "Faux signalement": {
    label: "Faux signalement",
    className: "false",
  },
};

export function formatStatusLabel(status) {
  return STATUS_CONFIG[status]?.label || status || "Inconnu";
}

export function getStatusClassName(status) {
  return STATUS_CONFIG[status]?.className || "unknown";
}

function StatusBadge({ status }) {
  const label = formatStatusLabel(status);
  const statusClassName = getStatusClassName(status);

  return (
    <span className={`status-badge status-badge--${statusClassName}`}>
      {label}
    </span>
  );
}

export default StatusBadge;