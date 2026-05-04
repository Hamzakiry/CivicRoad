import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { loginUser } from "../api/auth";
import { useAuth } from "../store/AuthContext";
import civicroadLogo from "../assets/civicroad-logo-blue.png";

function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [formValues, setFormValues] = useState({
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const redirectPath = location.state?.from?.pathname || "/dashboard";

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const userData = await loginUser(formValues);
      login(userData);
      navigate(redirectPath, { replace: true });
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          "Impossible de se connecter pour le moment."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setFormValues((currentValues) => ({
      ...currentValues,
      [name]: value,
    }));
  }

  return (
    <div className="login-exact">
      <section className="login-exact__left">
        <div className="login-exact__left-inner">
          <div className="login-exact__brand">
            <img
              src={civicroadLogo}
              alt="CivicRoad"
              className="login-exact__brand-logo"
            />
          </div>

          <div className="login-exact__hero-copy">
            <p className="login-exact__eyebrow">PLATEFORME CIVICROAD</p>

            <h1 className="login-exact__title">
              Pilotez les signalements urbains
            </h1>

            <p className="login-exact__description">
              Une plateforme moderne pour centraliser les incidents citoyens,
              suivre les interventions et améliorer la réactivité des services
              municipaux.
            </p>
          </div>

          <div className="login-exact__features">
            <article className="login-exact__feature">
              <div className="login-exact__feature-icon-wrap">
                <div className="login-exact__feature-icon">📍</div>
              </div>

              <div className="login-exact__feature-copy">
                <h3>Signalements localisés</h3>
                <p>
                  Visualisez rapidement les incidents sur la carte et identifiez
                  les zones prioritaires.
                </p>
              </div>

              <div className="login-exact__feature-arrow">›</div>
            </article>

            <article className="login-exact__feature">
              <div className="login-exact__feature-icon-wrap">
                <div className="login-exact__feature-icon">🛠️</div>
              </div>

              <div className="login-exact__feature-copy">
                <h3>Suivi opérationnel</h3>
                <p>
                  Passez de l’alerte à l’action et suivez chaque intervention en
                  temps réel.
                </p>
              </div>

              <div className="login-exact__feature-arrow">›</div>
            </article>

            <article className="login-exact__feature">
              <div className="login-exact__feature-icon-wrap">
                <div className="login-exact__feature-icon">📊</div>
              </div>

              <div className="login-exact__feature-copy">
                <h3>Vision commune</h3>
                <p>
                  Donnez aux équipes une vue claire des priorités et améliorez
                  la coordination.
                </p>
              </div>

              <div className="login-exact__feature-arrow">›</div>
            </article>
          </div>
        </div>
      </section>

      <section className="login-exact__right">
        <div className="login-exact__card">
          <div className="login-exact__card-logo-box">
            <img
              src={civicroadLogo}
              alt="CivicRoad"
              className="login-exact__card-logo"
            />
          </div>

          <div className="login-exact__card-header">
            <h2>Bienvenue sur CivicRoad</h2>
            <p>Connectez-vous pour accéder à votre espace</p>
          </div>

          <form className="login-exact__form" onSubmit={handleSubmit}>
            <label className="login-exact__field">
              <span>Adresse e-mail</span>
              <div className="login-exact__input-wrap">
                <span className="login-exact__input-icon">✉</span>
                <input
                  type="email"
                  name="email"
                  placeholder="exemple@ville.fr"
                  value={formValues.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </label>

            <label className="login-exact__field">
              <span>Mot de passe</span>
              <div className="login-exact__input-wrap login-exact__input-wrap--password">
                <span className="login-exact__input-icon">🔒</span>
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Votre mot de passe"
                  value={formValues.password}
                  onChange={handleChange}
                  required
                />
                <button
                  type="button"
                  className="login-exact__eye"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword
                      ? "Masquer le mot de passe"
                      : "Afficher le mot de passe"
                  }
                >
                  {showPassword ? "🙈" : "👁"}
                </button>
              </div>
            </label>

            <div className="login-exact__row">
              <label className="login-exact__remember">
                <input type="checkbox" />
                <span>Se souvenir de moi</span>
              </label>

              <a href="/" className="login-exact__forgot">
                Mot de passe oublié ?
              </a>
            </div>

            {error ? <div className="login-exact__error">{error}</div> : null}

            <button
              className="login-exact__submit"
              type="submit"
              disabled={loading}
            >
              {loading ? "Connexion en cours..." : "Se connecter"}
            </button>

            <div className="login-exact__divider">
              <span />
              <p>ou continuer avec</p>
              <span />
            </div>

            <button
              type="button"
              className="login-exact__sso"
              onClick={() => {}}
            >
              <span className="login-exact__sso-icon">🛡️</span>
              <span>Connexion SSO</span>
            </button>
          </form>

          <div className="login-exact__support">
            <span className="login-exact__support-icon">?</span>
            <p>
              Besoin d’aide ? <a href="/">Contactez le support</a>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default LoginPage;