import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import NotesSidebar from "./NotesSidebar";
import { useNotesApp } from "../context/NotesAppContext";

function AppLayout() {
  const { user, logout, darkMode, lastSavedAt, saveStatus, toast } = useNotesApp();

  return (
    <div className={`app-shell ${darkMode ? "dark" : ""}`}>
      <Navbar
        user={user}
        onLogout={logout}
      />

      <div className="app-status-bar card">
        <span>{saveStatus}</span>
        <span>Last save: {new Date(lastSavedAt).toLocaleTimeString()}</span>
      </div>

      <main className="layout routed-layout">
        <NotesSidebar />
        <section className="page-panel card">
          <Outlet />
        </section>
      </main>

      {toast ? <div className="toast-banner">{toast}</div> : null}
    </div>
  );
}

export default AppLayout;
