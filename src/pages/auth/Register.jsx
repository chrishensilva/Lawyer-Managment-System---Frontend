import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { useToast } from "../../contexts/ToastContext";
import API_BASE_URL from "../../config";
import { LockKeyhole, Mail, UserRound } from "lucide-react";
import appIcon from "../../assets/icon2.png";
import "./login.css";

function Register() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { setAuth } = useAuth();
  const { toast } = useToast();

  async function handleSubmit(e) {
    e.preventDefault();

    if (password !== confirmPassword) {
      return toast("Passwords do not match", "error");
    }

    setLoading(true);

    try {
      const res = await fetch(`${API_BASE_URL}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ username, email, password }),
      });
      const data = await res.json();

      if (data.status === "success") {
        toast("Registration successful!", "success");
        if (data.token) localStorage.setItem("token", data.token);
        setAuth(data.user);
        navigate("/app");
      } else {
        toast(data.message || "Registration failed", "error");
      }
    } catch (err) {
      console.error(err);
      toast("Registration failed. Please check server connection.", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page-wrapper">
      <main className="auth-card auth-card--register">
        <aside className="auth-panel">
          <div className="auth-monogram" aria-hidden="true">CM</div>
          <div className="auth-panel-message">
            <p className="auth-eyebrow">YOUR PRACTICE, IN CONTROL</p>
            <h1>A clearer way to manage every case.</h1>
            <p>Start organizing your clients, matters, and day-to-day work in one place.</p>
          </div>
        </aside>

        <section className="auth-content">
          <div className="auth-brand">
            <img src={appIcon} alt="" />
            <span>Case Management System</span>
          </div>

          <div className="auth-form-content">
            <h2 className="auth-title">Create Account</h2>
            <p className="auth-description">Set up your account to get started.</p>

            <form className="auth-form" onSubmit={handleSubmit}>
              <label className="auth-input" htmlFor="register-username">
                <UserRound size={18} aria-hidden="true" />
                <span className="auth-sr-only">Username</span>
                <input
                  id="register-username"
                  type="text"
                  placeholder="Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  required
                />
              </label>

              <label className="auth-input" htmlFor="register-email">
                <Mail size={18} aria-hidden="true" />
                <span className="auth-sr-only">Email address</span>
                <input
                  id="register-email"
                  type="email"
                  placeholder="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </label>

              <label className="auth-input" htmlFor="register-password">
                <LockKeyhole size={18} aria-hidden="true" />
                <span className="auth-sr-only">Password</span>
                <input
                  id="register-password"
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />
              </label>

              <label className="auth-input" htmlFor="register-confirm-password">
                <LockKeyhole size={18} aria-hidden="true" />
                <span className="auth-sr-only">Confirm password</span>
                <input
                  id="register-confirm-password"
                  type="password"
                  placeholder="Confirm password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />
              </label>

              <button type="submit" className="auth-submit" disabled={loading}>
                {loading ? "Creating account..." : "Create Account"}
              </button>
            </form>

            <p className="auth-footer">
              Already have an account? <Link to="/login">Sign in</Link>
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Register;
