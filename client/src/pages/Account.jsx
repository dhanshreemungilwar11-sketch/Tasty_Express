import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { LayoutDashboard, LogOut, Receipt } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import "./Account.css";

// Shown so recruiters and reviewers can try both sides of the app in one click.
const SHOW_DEMO = import.meta.env.VITE_SHOW_DEMO_LOGINS !== "false";
const DEMO = {
  customer: { email: "demo@tastyexpress.com", password: "demo1234" },
  admin: { email: "admin@tastyexpress.com", password: "admin1234" },
};

export default function Account() {
  const { user, isAdmin, login, register, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const next = searchParams.get("next");

  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  function switchMode(m) {
    setMode(m);
    setFormError("");
  }

  async function signIn(action) {
    setSubmitting(true);
    setFormError("");
    try {
      const signedIn = await action();
      showToast(`Welcome${mode === "signup" ? "" : " back"}, ${signedIn.name.split(" ")[0]}!`);
      // Only follow same-site paths, never an external URL from the query string.
      const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : null;
      navigate(safeNext || (signedIn.role === "admin" ? "/admin" : "/menu"), { replace: true });
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    signIn(() =>
      mode === "login" ? login(form.email, form.password) : register(form.name, form.email, form.password)
    );
  }

  if (user) {
    return (
      <section className="section account-section">
        <div className="container account-container">
          <div className="account-card">
            <p className="eyebrow">Signed in{isAdmin && " · Admin"}</p>
            <h2 className="account-name">{user.name}</h2>
            <p className="account-email">{user.email}</p>
            <div className="account-links">
              <Link to="/orders" className="btn btn-light">
                <Receipt size={18} /> My orders
              </Link>
              {isAdmin && (
                <Link to="/admin" className="btn btn-light">
                  <LayoutDashboard size={18} /> Admin dashboard
                </Link>
              )}
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  logout();
                  showToast("You've been logged out");
                }}
              >
                <LogOut size={18} /> Log out
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section account-section">
      <div className="container account-container">
        <div className="account-card">
          {next === "/checkout" && <p className="account-hint">Log in or create an account to place your order.</p>}

          <div className="account-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "login"}
              className={mode === "login" ? "is-active" : ""}
              onClick={() => switchMode("login")}
            >
              Login
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "signup"}
              className={mode === "signup" ? "is-active" : ""}
              onClick={() => switchMode("signup")}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit} className="account-form" noValidate>
            {mode === "signup" && (
              <label>
                Full name
                <input
                  type="text"
                  autoComplete="name"
                  required
                  value={form.name}
                  onChange={update("name")}
                  placeholder="Your name"
                />
              </label>
            )}
            <label>
              Email
              <input
                type="email"
                autoComplete="email"
                required
                value={form.email}
                onChange={update("email")}
                placeholder="you@example.com"
              />
            </label>
            <label>
              Password
              <input
                type="password"
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                required
                value={form.password}
                onChange={update("password")}
                placeholder={mode === "signup" ? "At least 8 characters" : "••••••••"}
              />
            </label>

            {formError && (
              <p className="form-error" role="alert">
                {formError}
              </p>
            )}

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Please wait…" : mode === "login" ? "Login" : "Create account"}
            </button>
          </form>

          {SHOW_DEMO && mode === "login" && (
            <div className="demo-logins">
              <p>Just looking around? Try a demo account:</p>
              <div>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => signIn(() => login(DEMO.customer.email, DEMO.customer.password))}
                >
                  Demo customer
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => signIn(() => login(DEMO.admin.email, DEMO.admin.password))}
                >
                  Demo admin
                </button>
              </div>
            </div>
          )}

          <p className="account-switch">
            {mode === "login" ? (
              <>
                Don't have an account?{" "}
                <button type="button" onClick={() => switchMode("signup")}>
                  Sign Up
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button type="button" onClick={() => switchMode("login")}>
                  Login
                </button>
              </>
            )}
          </p>
        </div>
      </div>
    </section>
  );
}
