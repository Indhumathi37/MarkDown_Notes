import { useEffect, useMemo, useRef, useState } from "react";
import { useNotesApp } from "../context/NotesAppContext";

const toTagsText = (tags) => (Array.isArray(tags) ? tags.join(", ") : "");

const toolbarActions = [
  { label: "H1", apply: (text) => `# ${text || "Heading"}` },
  { label: "Bold", apply: (text) => `**${text || "bold text"}**` },
  { label: "List", apply: (text) => `- ${text || "List item"}` },
  { label: "Task", apply: (text) => `- [ ] ${text || "Task item"}` },
  { label: "Quote", apply: (text) => `> ${text || "Quoted text"}` },
  { label: "Code", apply: (text) => `\`\`\`\n${text || "code block"}\n\`\`\`` },
];

function NoteEditor({
  note,
  onChange,
  onExportPdf,
  onDuplicate,
  onClear,
  onTogglePinned,
  onCopyMarkdown,
  exportLabel = "Export PDF",
}) {
  const { settings } = useNotesApp();
  const [title, setTitle] = useState(note?.title ?? "");
  const [content, setContent] = useState(note?.content ?? "");
  const [tagsText, setTagsText] = useState(toTagsText(note?.tags));
  const textareaRef = useRef(null);

  useEffect(() => {
    setTitle(note?.title ?? "");
    setContent(note?.content ?? "");
    setTagsText(toTagsText(note?.tags));
  }, [note?.id, note?.title, note?.content, note?.tags]);

  const handleTitleChange = (value) => {
    setTitle(value);
    if (!note) return;
    onChange({ title: value, content, tags: note.tags });
  };

  const handleContentChange = (value) => {
    setContent(value);
    if (!note) return;
    onChange({ title, content: value, tags: note.tags });
  };

  const handleTagsChange = (value) => {
    setTagsText(value);
    if (!note) return;
    onChange({
      title,
      content,
      tags: value
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
    });
  };

  const insertIntoEditor = (transform) => {
    if (!note || !textareaRef.current) return;

    const textarea = textareaRef.current;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = content.slice(start, end);
    const insertedText = transform(selectedText);
    const nextContent = `${content.slice(0, start)}${insertedText}${content.slice(end)}`;

    setContent(nextContent);
    onChange({ title, content: nextContent, tags: note.tags });

    requestAnimationFrame(() => {
      textarea.focus();
      const cursor = start + insertedText.length;
      textarea.setSelectionRange(cursor, cursor);
    });
  };

  const lines = content.split('\n').length;

  const stats = useMemo(() => {
    const words = content.trim() ? content.trim().split(/\s+/).length : 0;
    const chars = content.length;
    const wordsPerMinute = 200; // Average reading speed
    const minutes = words > 0 ? Math.ceil(words / wordsPerMinute) : 0;
    return { words, chars, minutes };
  }, [content]);

  return (
    <div className="editor">
      <div className="editor-header">
        <h2>Editor</h2>
        <div className="editor-actions">
          <button className="ghost-btn" onClick={onTogglePinned} disabled={!note}>
            {note?.pinned ? "Unpin" : "Pin"}
          </button>
          <button className="ghost-btn" onClick={onDuplicate} disabled={!note}>
            Duplicate
          </button>
          <button className="ghost-btn" onClick={onCopyMarkdown} disabled={!note}>
            Copy
          </button>
          <button className="ghost-btn" onClick={onClear} disabled={!note}>
            Clear
          </button>
          <button className="secondary-btn" onClick={onExportPdf} disabled={!note}>
            {exportLabel}
          </button>
        </div>
      </div>

      <input
        className="title-input"
        type="text"
        placeholder="Note title"
        value={title}
        onChange={(e) => handleTitleChange(e.target.value)}
      />

      <div className="editor-tools">
        <div className="toolbar-row">
          {toolbarActions.map((action) => (
            <button
              key={action.label}
              type="button"
              className="toolbar-btn"
              onClick={() => insertIntoEditor(action.apply)}
              disabled={!note}
            >
              {action.label}
            </button>
          ))}
        </div>
      </div>

      <div className="tags-row">
        <label>
          Tags (comma-separated)
          <input
            className="title-input"
            type="text"
            placeholder="work, ideas, draft"
            value={tagsText}
            onChange={(e) => handleTagsChange(e.target.value)}
          />
        </label>
      </div>

      <div className="stats-row">
        <span>{stats.words} words</span>
        <span>{stats.chars} chars</span>
        <span>{stats.minutes ? `${stats.minutes} min read` : "-"}</span>
      </div>

      <div className="editor-input-container">
        {settings.showLineNumbers && (
          <div className="line-numbers">
            {Array.from({ length: lines }, (_, i) => (
              <span key={i + 1}>{i + 1}</span>
            ))}
          </div>
        )}
        <textarea
          ref={textareaRef}
          className={`markdown-input ${settings.showLineNumbers ? 'with-line-numbers' : ''}`}
          style={{ fontSize: `${settings.editorFontSize}px` }}
          placeholder="Write markdown here..."
          value={content}
          onChange={(e) => handleContentChange(e.target.value)}
        />
      </div>
    </div>
  );
}

export default NoteEditor;
