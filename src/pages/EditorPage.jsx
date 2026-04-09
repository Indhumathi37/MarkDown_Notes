import { useNavigate } from "react-router-dom";
import { useEffect, useState, useRef, useCallback } from "react";
import BlockEditor from "../components/BlockEditor";
import { formatTimestamp, useNotesApp } from "../context/NotesAppContext";

function EditorPage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const debounceRef = useRef(null);
  const {
    handleClearNote,
    handleCopyMarkdown,
    handleDuplicateNote,
    handleTogglePinned,
    handleUpdateNote,
    handleExportPdf,
    selectedNote,
    saveStatus,
  } = useNotesApp();

  // Update local title state when selectedNote changes
  useEffect(() => {
    setTitle(selectedNote?.title || "");
  }, [selectedNote?.title]);

  // Debounced title update
  const debouncedTitleUpdate = useCallback((newTitle) => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(() => {
      if (selectedNote) {
        handleUpdateNote({ title: newTitle, content: selectedNote.content || "", tags: selectedNote.tags || [] });
      }
    }, 300);
  }, [handleUpdateNote, selectedNote]);

  const handleTitleChange = (value) => {
    setTitle(value);
    debouncedTitleUpdate(value);
  };

  const handleTitleBlur = () => {
    // Save immediately when losing focus
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    if (selectedNote) {
      handleUpdateNote({ title: title, content: selectedNote.content || "", tags: selectedNote.tags || [] });
    }
  };

  // Cleanup debounce on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  // Keyboard shortcut for saving
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        handleSaveNote();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [selectedNote]);

  const handleSaveNote = async () => {
    if (!selectedNote) return;

    // Provide immediate visual feedback
    const button = document.querySelector('.save-note-btn');
    if (button) {
      button.textContent = '💾 Saving...';
      button.disabled = true;
      button.style.opacity = '0.7';
    }

    try {
      await handleUpdateNote({ title: selectedNote.title, content: selectedNote.content, tags: selectedNote.tags });

      // Show success feedback
      if (button) {
        button.textContent = '✅ Saved!';
        button.style.background = 'var(--success)';
        button.style.borderColor = 'var(--success)';
        setTimeout(() => {
          button.textContent = '💾 Save Note';
          button.disabled = false;
          button.style.opacity = '1';
          button.style.background = '';
          button.style.borderColor = '';
        }, 1500);
      }
    } catch (error) {
      console.error('Save error:', error);
      if (button) {
        button.textContent = '❌ Error';
        button.style.background = 'var(--danger)';
        button.style.borderColor = 'var(--danger)';
        setTimeout(() => {
          button.textContent = '💾 Save Note';
          button.disabled = false;
          button.style.opacity = '1';
          button.style.background = '';
          button.style.borderColor = '';
        }, 2000);
      }
    }
  };

  return (
    <div className="editor-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">Compose</span>
          <h2>Editor</h2>
          <p>Edit the selected note here while keeping navigation and note selection available in the sidebar.</p>
        </div>
      </div>

      <div className="section-card editor-page-card">
        <div className="editor-header">
          <div className="editor-actions">
            <button onClick={handleSaveNote} className="save-note-btn">
              💾 Save Note
            </button>
            <button onClick={() => handleExportPdf(null, selectedNote)} className="export-pdf-btn" title="Export this note as PDF">
              📄 Export PDF
            </button>
            <span className="save-hint">Ctrl+S to save current block</span>
          </div>
        </div>
        <div className="note-title-section">
          <input
            type="text"
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            onBlur={handleTitleBlur}
            placeholder="Enter a title for your note..."
            className="note-title-input"
          />
        </div>
        <BlockEditor
          note={selectedNote}
          onChange={handleUpdateNote}
        />
        <div className="note-meta">
          <span>Created: {formatTimestamp(selectedNote?.createdAt)}</span>
          <span>Updated: {formatTimestamp(selectedNote?.updatedAt)}</span>
        </div>
      </div>
    </div>
  );
}

export default EditorPage;
