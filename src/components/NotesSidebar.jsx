import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import SearchBar from "./SearchBar";
import { useNotesApp } from "../context/NotesAppContext";

function PageTreeItem({ item, onSelect, selectedId, onCreateNote, onDelete, onExportPdf }) {
  const [isExpanded, setIsExpanded] = useState(true);
  const navigate = useNavigate();

  const handleClick = () => {
    if (item.type === "folder") {
      setIsExpanded(!isExpanded);
    } else {
      onSelect(item.id);
      navigate("/preview");
    }
  };

  const handleCreateNoteHere = (e) => {
    e.stopPropagation();
    onCreateNote(item.id);
    navigate("/editor");
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    onDelete(item.id);
  };

  return (
    <div className="page-tree-item">
      <div
        className={`page-tree-item-header ${item.id === selectedId ? "active" : ""} ${item.type === "folder" ? "folder" : "page"}`}
        onClick={handleClick}
        style={{ paddingLeft: `${item.level * 16 + 8}px` }}
      >
        {item.type === "folder" && (
          <span className="folder-toggle">
            {isExpanded ? "▼" : "▶"}
          </span>
        )}
        <span className="page-icon">
          {item.type === "folder" ? "📁" : "📄"}
        </span>
        <span className="page-title">
          {item.title || "Untitled Note"}
          {item.updatedAt && Date.now() - item.updatedAt < 5000 && (
            <span className="recently-saved-indicator" title="Recently saved">●</span>
          )}
        </span>
        <div className="page-actions">
          {item.type === "folder" && (
            <button
              className="page-action-btn"
              onClick={handleCreateNoteHere}
              title="Create note here"
            >
              +
            </button>
          )}
          {item.type === "page" && (
            <>
              <button
                className="page-action-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  onExportPdf(null, item);
                }}
                title="Export as PDF"
              >
                📄
              </button>
              <button
                className="page-action-btn"
                onClick={handleCreateNoteHere}
                title="Create note here"
              >
                +
              </button>
            </>
          )}
          <button
            className="page-action-btn delete"
            onClick={handleDelete}
            title="Delete"
          >
            ×
          </button>
        </div>
      </div>

      {item.type === "folder" && isExpanded && item.children && item.children.length > 0 && (
        <div className="page-tree-children">
          {item.children.map((child) => (
            <PageTreeItem
              key={child.id}
              item={child}
              selectedId={selectedId}
              onSelect={onSelect}
              onCreateNote={onCreateNote}
              onDelete={onDelete}
              onExportPdf={onExportPdf}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function PageTree({ pages, selectedId, onSelect, onCreateNote, onDelete, onExportPdf }) {
  return (
    <div className="page-tree">
      {pages.map((item) => (
        <PageTreeItem
          key={item.id}
          item={item}
          selectedId={selectedId}
          onSelect={onSelect}
          onCreateNote={onCreateNote}
          onDelete={onDelete}
          onExportPdf={onExportPdf}
        />
      ))}
    </div>
  );
}

function NotesSidebar() {
  const navigate = useNavigate();
  const {
    pagesHierarchy,
    handleCreateNote,
    handleDeleteNote,
    searchText,
    selectedNoteId,
    setSearchText,
    setSelectedNoteId,
    handleExportPdf,
  } = useNotesApp();

  const onCreateNote = () => {
    handleCreateNote();
    navigate("/editor");
  };

  // Keyboard shortcut for creating new notes
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault();
        onCreateNote();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <aside className="sidebar card">
      <div className="sidebar-actions">
        <button className="primary-btn" onClick={onCreateNote} title="Create new note (Ctrl+N)">
          + New Note
        </button>
        <div className="create-hint">
          <small>Tip: Press <kbd>Ctrl+N</kbd> to create a new note quickly</small>
        </div>
      </div>

      <SearchBar value={searchText} onChange={setSearchText} />

      <div className="sidebar-content">
        <PageTree
          pages={pagesHierarchy}
          selectedId={selectedNoteId}
          onSelect={setSelectedNoteId}
          onCreateNote={handleCreateNote}
          onDelete={handleDeleteNote}
          onExportPdf={handleExportPdf}
        />
      </div>
    </aside>
  );
}

export default NotesSidebar;
