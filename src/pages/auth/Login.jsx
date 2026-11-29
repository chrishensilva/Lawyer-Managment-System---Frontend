import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { useToast } from "../../contexts/ToastContext";
import API_BASE_URL from "../../config";
import { LockKeyhole, UserRound } from "lucide-react";
import appIcon from "../../assets/icon2.png";
import "./login.css";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { setAuth } = useAuth();
  const { toast } = useToast();

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();

      if (data.status === "success") {
        if (data.token) localStorage.setItem("token", data.token);
        setAuth(data.user);
        navigate("/app");
      } else {
        toast(data.message || "Incorrect username or password", "error");
      }
    } catch (err) {
      console.error(err);
      toast("Login failed. Please check server connection.", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page-wrapper">
      <main className="auth-card">
        <aside className="auth-panel">
          <div className="auth-monogram" aria-hidden="true">CM</div>
          <div className="auth-panel-message">
            <p className="auth-eyebrow">CASE MANAGEMENT, MADE SIMPLE</p>
            <h1>Every case, organized. Every detail, in reach.</h1>
            <p>Bring your cases, clients, and legal team together in one workspace.</p>
          </div>
        </aside>

        <section className="auth-content">
          <div className="auth-brand">
            <img src={appIcon} alt="" />
            <span>Case Management System</span>
          </div>

          <div className="auth-form-content">
            <h2 className="auth-title">Sign In</h2>
            <p className="auth-description">Sign in to continue to your workspace.</p>

            <form className="auth-form" onSubmit={handleSubmit}>
              <label className="auth-input" htmlFor="login-username">
                <UserRound size={18} aria-hidden="true" />
                <span className="auth-sr-only">Username</span>
                <input
                  id="login-username"
                  type="text"
                  placeholder="Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  required
                />
              </label>

              <label className="auth-input" htmlFor="login-password">
                <LockKeyhole size={18} aria-hidden="true" />
                <span className="auth-sr-only">Password</span>
                <input
                  id="login-password"
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
              </label>

              <button className="auth-submit" type="submit" disabled={loading}>
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </form>

            <p className="auth-footer">
              Don&apos;t have an account? <Link to="/register">Create account</Link>
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Login;
