import { Link } from "react-router-dom";
import { useNotesApp } from "../context/NotesAppContext";

function InsightsPage() {
  const { availableTags, filteredNotes, notes, stats } = useNotesApp();

  const averageWords = stats.total ? Math.round(stats.words / stats.total) : 0;
  const filteredCount = filteredNotes.length;
  const untaggedCount = notes.filter((note) => note.tags.length === 0).length;
  const longestNote = notes.reduce((currentLongest, note) => {
    const nextWords = note.content.trim() ? note.content.trim().split(/\s+/).length : 0;
    if (!currentLongest || nextWords > currentLongest.words) {
      return { title: note.title, words: nextWords };
    }
    return currentLongest;
  }, null);

  return (
    <div className="insights-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">Measure</span>
          <h2>Insights</h2>
          <p>Track how your note library is growing and surface a few quick signals before you jump back into writing.</p>
        </div>

        <div className="page-actions">
          <Link className="secondary-btn route-btn" to="/library">
            Open Library
          </Link>
          <Link className="secondary-btn route-btn" to="/editor">
            Start Writing
          </Link>
        </div>
      </div>

      <div className="metric-strip">
        <article className="metric-tile">
          <span>Average words</span>
          <strong>{averageWords}</strong>
        </article>
        <article className="metric-tile">
          <span>Filtered results</span>
          <strong>{filteredCount}</strong>
        </article>
        <article className="metric-tile">
          <span>Untagged notes</span>
          <strong>{untaggedCount}</strong>
        </article>
      </div>

      <div className="insights-grid">
        <section className="section-card">
          <div className="section-heading">
            <h3>Workspace health</h3>
            <span>{stats.total} notes total</span>
          </div>
          <p className="insight-copy">
            {stats.pinned
              ? `${stats.pinned} pinned notes are ready for quick access, and ${availableTags.length} tags help organize the workspace.`
              : `You have ${availableTags.length} tags available, and pinning a few notes could make your workspace faster to navigate.`}
          </p>
          <div className="note-meta">
            <span>Tagged notes: {stats.tagged}</span>
            <span>Total words: {stats.words}</span>
          </div>
        </section>

        <section className="section-card">
          <div className="section-heading">
            <h3>Longest note</h3>
            <span>{longestNote?.words ?? 0} words</span>
          </div>
          <h4>{longestNote?.title || "Untitled Note"}</h4>
          <p className="insight-copy">
            {longestNote?.words
              ? "This note currently contains the most content in your workspace."
              : "Start writing to generate richer workspace insights."}
          </p>
        </section>
      </div>
    </div>
  );
}

export default InsightsPage;
