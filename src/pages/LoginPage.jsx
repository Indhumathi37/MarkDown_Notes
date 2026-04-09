import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useNotesApp } from "../context/NotesAppContext";

function LoginPage() {
  const navigate = useNavigate();
  const { login } = useNotesApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!email || !password) {
      setError("Please enter both email and password.");
      return;
    }

    const success = login({ email, password });

    if (success) {
      navigate("/");
    } else {
      setError("Invalid email or password. Please try again.");
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-shell">
        <header className="auth-navbar card">
          <div className="auth-navbar-copy">
            <h1>Markdown Notes</h1>
            <p>Access your notes, previews, and writing workspace in one place.</p>
          </div>

          <nav className="auth-navbar-links" aria-label="Login page navigation">
            <Link className="auth-nav-btn auth-nav-btn-primary" to="/login">
              Login
            </Link>
            <Link className="auth-nav-btn auth-nav-btn-secondary" to="/register">
              Register
            </Link>
          </nav>
        </header>

        <section className="auth-card card">
          <span className="eyebrow">Sign in</span>
          <h2>Welcome back to Markdown Notes</h2>
          <p>Log in to continue writing, previewing, and managing your markdown notes.</p>

          <form className="auth-form" onSubmit={handleSubmit}>
            <label className="field">
              <span>Email</span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="title-input"
                placeholder="you@example.com"
              />
            </label>

            <label className="field">
              <span>Password</span>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="title-input"
                placeholder="Enter your password"
              />
            </label>

            {error ? <div className="form-error">{error}</div> : null}

            <button type="submit" className="primary-btn">
              Sign in
            </button>
          </form>

          <p className="auth-footer">
            New here? <Link className="text-link" to="/register">Create an account</Link>
          </p>
        </section>
      </div>
    </div>
  );
}

export default LoginPage;
