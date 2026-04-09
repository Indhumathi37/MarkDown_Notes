import { useState } from "react";
import { useNotesApp } from "../context/NotesAppContext";

function SettingsPage() {
  const { user, settings, updateSettings, updateProfile, darkMode, setDarkMode } = useNotesApp();
  const [name, setName] = useState(user?.name || "");
  const [fontSize, setFontSize] = useState(settings.editorFontSize || 16);
  const [showLineNumbers, setShowLineNumbers] = useState(settings.showLineNumbers || false);
  const [status, setStatus] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    updateProfile({ name });
    updateSettings({ editorFontSize: Number(fontSize), showLineNumbers });
    setStatus("Settings saved.");
    window.setTimeout(() => setStatus(""), 2400);
  };

  return (
    <div className="settings-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">Settings</span>
          <h2>Personalize your workspace</h2>
          <p>Update your profile, control the editor appearance, and choose your preferred theme.</p>
        </div>
      </div>

      <section className="section-card">
        <form className="settings-form" onSubmit={handleSubmit}>
          <div className="field">
            <label>Name</label>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="title-input"
              placeholder="Your display name"
            />
          </div>

          <div className="field">
            <label>Theme mode</label>
            <button
              type="button"
              className="secondary-btn"
              onClick={() => setDarkMode((prev) => !prev)}
            >
              Switch to {darkMode ? "Light" : "Dark"} mode
            </button>
          </div>

          <div className="field">
            <label>Editor font size</label>
            <input
              type="number"
              min="12"
              max="24"
              value={fontSize}
              onChange={(event) => setFontSize(event.target.value)}
              className="title-input"
            />
          </div>

          <div className="checkbox-row">
            <label>
              <input
                type="checkbox"
                checked={showLineNumbers}
                onChange={(event) => setShowLineNumbers(event.target.checked)}
              />
              Show line numbers in editor
            </label>
          </div>

          <button type="submit" className="primary-btn">
            Save settings
          </button>

          {status && <div className="form-note">{status}</div>}
        </form>
      </section>
    </div>
  );
}

export default SettingsPage;
