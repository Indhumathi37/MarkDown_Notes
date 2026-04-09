import { useState } from "react";
import { Link } from "react-router-dom";
import { formatTimestamp, useNotesApp } from "../context/NotesAppContext";

function DatabasePage() {
  const { notes, handleDeleteNote } = useNotesApp();
  const [sortField, setSortField] = useState('updated');
  const [sortDirection, setSortDirection] = useState('desc');
  const [filterText, setFilterText] = useState('');

  const filteredAndSortedNotes = notes
    .filter(note => {
      if (!filterText) return true;
      const query = filterText.toLowerCase();
      return (
        note.title.toLowerCase().includes(query) ||
        note.content.toLowerCase().includes(query) ||
        note.tags.some(tag => tag.toLowerCase().includes(query))
      );
    })
    .sort((a, b) => {
      let aValue, bValue;

      switch (sortField) {
        case 'title':
          aValue = a.title.toLowerCase();
          bValue = b.title.toLowerCase();
          break;
        case 'created':
          aValue = a.createdAt;
          bValue = b.createdAt;
          break;
        case 'updated':
        default:
          aValue = a.updatedAt;
          bValue = b.updatedAt;
          break;
      }

      if (sortDirection === 'asc') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const getSortIcon = (field) => {
    if (sortField !== field) return '↕️';
    return sortDirection === 'asc' ? '↑' : '↓';
  };

  return (
    <div className="database-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">Database</span>
          <h2>All Notes</h2>
          <p>View and manage all your notes in a structured database format.</p>
        </div>
      </div>

      <div className="database-controls">
        <input
          type="text"
          placeholder="Search notes..."
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
          className="search-input"
        />
        <span className="results-count">
          {filteredAndSortedNotes.length} of {notes.length} notes
        </span>
      </div>

      <div className="database-table-container">
        <table className="database-table">
          <thead>
            <tr>
              <th onClick={() => handleSort('title')} className="sortable">
                Title {getSortIcon('title')}
              </th>
              <th>Content Preview</th>
              <th>Tags</th>
              <th onClick={() => handleSort('created')} className="sortable">
                Created {getSortIcon('created')}
              </th>
              <th onClick={() => handleSort('updated')} className="sortable">
                Updated {getSortIcon('updated')}
              </th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredAndSortedNotes.map((note) => (
              <tr key={note.id}>
                <td>
                  <Link to={`/editor`} className="database-title-link" onClick={() => {
                    // This would need to be implemented to select the note
                    // For now, just navigate to editor
                  }}>
                    {note.title || 'Untitled'}
                  </Link>
                  {note.pinned && <span className="pinned-badge">📌</span>}
                </td>
                <td className="content-preview">
                  {note.content.slice(0, 100)}{note.content.length > 100 ? '...' : ''}
                </td>
                <td>
                  <div className="tag-list">
                    {note.tags.map((tag, index) => (
                      <span key={index} className="tag-chip">{tag}</span>
                    ))}
                  </div>
                </td>
                <td>{formatTimestamp(note.createdAt)}</td>
                <td>{formatTimestamp(note.updatedAt)}</td>
                <td>
                  <div className="table-actions">
                    <Link to={`/editor`} className="action-btn edit">
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDeleteNote(note.id)}
                      className="action-btn delete"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredAndSortedNotes.length === 0 && (
          <div className="empty-database">
            <p>No notes found. <Link to="/editor">Create your first note</Link></p>
          </div>
        )}
      </div>
    </div>
  );
}

export default DatabasePage;