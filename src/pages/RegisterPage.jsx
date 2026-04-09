import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useNotesApp } from "../context/NotesAppContext";

function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useNotesApp();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!name || !email || !password) {
      setError("Please fill out every field.");
      return;
    }

    const success = register({ name, email, password });
    if (success) {
      navigate("/");
    } else {
      setError("This account already exists or information is invalid.");
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-shell">
        <header className="auth-navbar card">
          <div className="auth-navbar-copy">
            <h1>Markdown Notes</h1>
            <p>Create your account and start organizing your markdown notes in one place.</p>
          </div>

          <nav className="auth-navbar-links" aria-label="Register page navigation">
            <Link className="auth-nav-btn auth-nav-btn-secondary" to="/login">
              Login
            </Link>
            <Link className="auth-nav-btn auth-nav-btn-primary" to="/register">
              Register
            </Link>
          </nav>
        </header>

        <section className="auth-card card">
          <span className="eyebrow">Register</span>
          <h2>Create your Markdown Notes account</h2>
          <p>Register now to save your notes locally and access your workspace anytime.</p>

          <form className="auth-form" onSubmit={handleSubmit}>
            <label className="field">
              <span>Name</span>
              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="title-input"
                placeholder="Your name"
              />
            </label>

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
                placeholder="Choose a password"
              />
            </label>

            {error ? <div className="form-error">{error}</div> : null}

            <button type="submit" className="primary-btn">
              Create account
            </button>
          </form>

          <p className="auth-footer">
            Already registered? <Link className="text-link" to="/login">Sign in</Link>
          </p>
        </section>
      </div>
    </div>
  );
}

export default RegisterPage;
