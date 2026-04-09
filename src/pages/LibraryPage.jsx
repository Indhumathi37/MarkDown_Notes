import { Link } from "react-router-dom";
import { formatTimestamp, useNotesApp } from "../context/NotesAppContext";

function LibraryPage() {
  const { availableTags, filteredNotes, notes, selectedNote } = useNotesApp();

  return (
    <div className="library-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">Browse</span>
          <h2>Library</h2>
          <p>Scan your note collection, jump through tags, and keep an eye on what has changed most recently.</p>
        </div>

        <div className="page-actions">
          <Link className="secondary-btn route-btn" to="/editor">
            Open Editor
          </Link>
          <Link className="secondary-btn route-btn" to="/preview">
            Open Preview
          </Link>
        </div>
      </div>

      <div className="library-grid">
        <section className="section-card">
          <div className="section-heading">
            <h3>Tag collection</h3>
            <span>{availableTags.length} tags</span>
          </div>
          <div className="chip-row">
            {availableTags.length ? (
              availableTags.map((tag) => (
                <span key={tag} className="preview-tag">
                  #{tag}
                </span>
              ))
            ) : (
              <p className="empty-state">Add tags in the editor to build your library.</p>
            )}
          </div>
        </section>

        <section className="section-card">
          <div className="section-heading">
            <h3>Current selection</h3>
            <span>{selectedNote?.pinned ? "Pinned" : "Active"}</span>
          </div>
          <h4>{selectedNote?.title || "Untitled Note"}</h4>
          <p className="insight-copy">
            {selectedNote?.content?.slice(0, 180) || "Choose a note from the sidebar to inspect it here."}
          </p>
          <div className="note-meta">
            <span>Created: {formatTimestamp(selectedNote?.createdAt)}</span>
            <span>Updated: {formatTimestamp(selectedNote?.updatedAt)}</span>
          </div>
        </section>
      </div>

      <section className="section-card">
        <div className="section-heading">
          <h3>Recent notes</h3>
          <span>
            Showing {Math.min(filteredNotes.length, 8)} of {notes.length}
          </span>
        </div>
        <div className="library-list">
          {filteredNotes.slice(0, 8).map((note) => (
            <article key={note.id} className="library-list-item">
              <div>
                <strong>{note.title}</strong>
                <p>{note.content.slice(0, 140) || "No content yet."}</p>
              </div>
              <span>{formatTimestamp(note.updatedAt)}</span>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

export default LibraryPage;
