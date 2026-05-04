import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../store/AuthContext";

const navigationItems = [
  {
    to: "/dashboard",
    title: "Tableau de bord",
    description: "Vue synthétique de la commune",
  },
  {
    to: "/reports",
    title: "Signalements",
    description: "Consulter tous les incidents",
  },
  {
    to: "/map",
    title: "Carte",
    description: "Visualiser les incidents sur la carte",
  },
  {
    to: "/false-reports",
    title: "Faux signalements",
    description: "Gérer les signalements archivés",
  },
];

function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const municipalityLabel =
    user?.municipality || user?.city || "Commune non attribuée";

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="app-shell">
      <aside className="app-shell__sidebar">
        <div className="brand-block">
          <span className="brand-badge">Dashboard communal</span>

          <div>
            <h1 className="brand-title">CivicRoad</h1>
            <p className="brand-text">
              Espace de travail des agents communaux pour suivre, traiter et
              prioriser les signalements citoyens.
            </p>
          </div>

          <nav className="nav-list" aria-label="Navigation principale">
            {navigationItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  isActive ? "nav-link active" : "nav-link"
                }
              >
                <span className="nav-link__title">{item.title}</span>
                <span className="nav-link__meta">{item.description}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="sidebar-card">
          <p className="sidebar-card__label">Session active</p>
          <p className="sidebar-card__value">
            {user?.name || "Administrateur CivicRoad"}
          </p>
          <p className="nav-link__meta">{user?.email || "admin@civicroad.ma"}</p>
          <p className="nav-link__meta">{municipalityLabel}</p>

          <button className="ghost-button" onClick={handleLogout} type="button">
            Se déconnecter
          </button>
        </div>
      </aside>

      <div className="app-shell__body">
        <header className="app-shell__header">
          <div className="header-copy">
            <p className="header-eyebrow">Centre de supervision municipale</p>
            <h2 className="header-title">
              Gérez plus rapidement les incidents urbains.
            </h2>
            <p className="header-text">
              Suivez les signalements en attente, faites avancer les interventions
              en cours et gardez une vue claire sur les incidents de votre commune.
            </p>
          </div>

          <div className="user-chip">
            <span className="user-chip__email">
              {user?.email || "admin@civicroad.ma"}
            </span>
            <span className="user-chip__role">
              {user?.role || "admin"} · {municipalityLabel}
            </span>
          </div>
        </header>

        <main className="page-area">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AppShell;