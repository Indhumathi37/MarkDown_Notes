import { useNavigate } from "react-router-dom";

const formatTimestamp = (value) => {
  if (!value) return "-";
  return new Date(value).toLocaleDateString();
};

function NotesList({ notes, selectedNoteId, onSelectNote, onDeleteNote }) {
  const navigate = useNavigate();

  if (notes.length === 0) {
    return <p className="empty-state">No notes match your search.</p>;
  }

  return (
    <div className="notes-list">
      {notes.map((note) => (
        <article
          key={note.id}
          className={`note-card ${note.id === selectedNoteId ? "active" : ""}`}
          onClick={() => onSelectNote(note.id)}
        >
          <div>
            <h3>
              {note.title}
              {note.pinned ? <span className="pinned-badge">Pinned</span> : null}
            </h3>
            <p>{note.content.slice(0, 100) || "No content yet..."}</p>
            <div className="note-meta-row">
              <span>{formatTimestamp(note.updatedAt)}</span>
              {note.tags?.length ? <span>{note.tags.join(", ")}</span> : <span>No tags</span>}
            </div>
          </div>

          <div className="note-actions">
            <button
              className="ghost-btn"
              onClick={(e) => {
                e.stopPropagation();
                navigate("/editor");
              }}
            >
              Edit
            </button>
            <button
              className="delete-btn"
              onClick={(e) => {
                e.stopPropagation();
                onDeleteNote(note.id);
              }}
            >
              Delete
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}

export default NotesList;
