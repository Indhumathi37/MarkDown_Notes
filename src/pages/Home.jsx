import { Link } from "react-router-dom";
import Preview from "../components/Preview";
import { formatTimestamp, useNotesApp } from "../context/NotesAppContext";

function Home() {
  const { filteredNotes, notes, selectedNote, stats, handleCreateNote } = useNotesApp();

  const onCreateNote = () => {
    handleCreateNote();
    // Navigate to editor will happen via the Link
  };

  return (
    <div className="dashboard-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">Workspace</span>
          <h2>Dashboard</h2>
          <p>Jump into your notes from one place and move to the dedicated editor or preview page when you need focus.</p>
        </div>

        <div className="page-actions">
          <Link className="primary-btn route-btn" to="/editor" onClick={onCreateNote}>
            + Create New Note
          </Link>
          <Link className="secondary-btn route-btn" to="/editor">
            Open Editor
          </Link>
          <Link className="secondary-btn route-btn" to="/library">
            Browse Library
          </Link>
          <Link className="secondary-btn route-btn" to="/insights">
            View Insights
          </Link>
          <Link className="secondary-btn route-btn" to="/preview">
            Open Preview
          </Link>
        </div>
      </div>

      <div className="dashboard-stats">
        <article className="stat-card">
          <span>Total notes</span>
          <strong>{stats.total}</strong>
        </article>
        <article className="stat-card">
          <span>Pinned notes</span>
          <strong>{stats.pinned}</strong>
        </article>
        <article className="stat-card">
          <span>Tagged notes</span>
          <strong>{stats.tagged}</strong>
        </article>
        <article className="stat-card">
          <span>Total words</span>
          <strong>{stats.words}</strong>
        </article>
      </div>

      <div className="dashboard-grid">
        <section className="section-card">
          <div className="section-heading">
            <h3>Selected note</h3>
            <span>{selectedNote?.pinned ? "Pinned" : "Active"}</span>
          </div>
          <h4>{selectedNote?.title || "Untitled Note"}</h4>
          <p className="dashboard-copy">
            {selectedNote?.content?.slice(0, 240) || "Pick a note from the sidebar or create a new one to get started."}
          </p>
          <div className="note-meta">
            <span>Created: {formatTimestamp(selectedNote?.createdAt)}</span>
            <span>Updated: {formatTimestamp(selectedNote?.updatedAt)}</span>
          </div>
        </section>

        <section className="section-card">
          <div className="section-heading">
            <h3>Preview snapshot</h3>
            <Link className="text-link" to="/preview">
              Full preview
            </Link>
          </div>
          <div className="dashboard-preview">
            <Preview note={selectedNote} />
          </div>
        </section>
      </div>

      <section className="section-card">
        <div className="section-heading">
          <h3>Recent results</h3>
          <span>
            Showing {filteredNotes.length} of {notes.length}
          </span>
        </div>
        <div className="dashboard-list">
          {filteredNotes.slice(0, 5).map((note) => (
            <article key={note.id} className="dashboard-list-item">
              <div>
                <strong>{note.title}</strong>
                <p>{note.content.slice(0, 120) || "No content yet."}</p>
              </div>
              <span>{formatTimestamp(note.updatedAt)}</span>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

export default Home;
