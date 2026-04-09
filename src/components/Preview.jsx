import { forwardRef, useMemo } from "react";
import ReactMarkdown from "react-markdown";

const getHeadings = (content) =>
  content
    .split("\n")
    .map((line) => line.match(/^(#{1,6})\s+(.+)$/))
    .filter(Boolean)
    .map((match, index) => ({
      id: `heading-${index}-${match[2]
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")}`,
      level: match[1].length,
      text: match[2].trim(),
    }));

const getReadingStats = (content) => {
  const text = content.trim();
  const words = text ? text.split(/\s+/).length : 0;
  const characters = content.length;
  const minutes = words ? Math.max(1, Math.round(words / 200)) : 0;
  return { words, characters, minutes };
};

const formatTimestamp = (value) => {
  if (!value) return "-";
  return new Date(value).toLocaleString();
};

const Preview = forwardRef(function Preview({ note }, ref) {
  const content = note?.content ?? "";

  const headings = useMemo(() => getHeadings(content), [content]);
  const stats = useMemo(() => getReadingStats(content), [content]);

  const markdownComponents = useMemo(() => {
    let headingIndex = 0;
    const createHeading = (Tag) =>
      function Heading({ children, ...props }) {
        const heading = headings[headingIndex++];
        return (
          <Tag id={heading?.id} {...props}>
            {children}
          </Tag>
        );
      };

    return {
      h1: createHeading("h1"),
      h2: createHeading("h2"),
      h3: createHeading("h3"),
      h4: createHeading("h4"),
      h5: createHeading("h5"),
      h6: createHeading("h6"),
    };
  }, [headings]);

  return (
    <div className="preview-wrap">
      <div className="preview-header">
        <div className="preview-heading">
          <h2>Preview</h2>
          <p className="preview-subtitle">
            {content ? "Rendered markdown output with document outline." : "Start typing to generate a live preview."}
          </p>
        </div>
      </div>

      <div className="preview-summary">
        <div className="preview-summary-main">
          <strong>{note?.title || "Untitled Note"}</strong>
          <div className="preview-metrics">
            <span>{stats.words} words</span>
            <span>{stats.characters} chars</span>
            <span>{stats.minutes ? `${stats.minutes} min read` : "-"}</span>
          </div>
        </div>
        <span className="preview-updated">Updated {formatTimestamp(note?.updatedAt)}</span>
      </div>

      {note?.tags?.length ? (
        <div className="preview-tags">
          {note.tags.map((tag) => (
            <span key={tag} className="preview-tag">
              #{tag}
            </span>
          ))}
        </div>
      ) : null}

      <div className="preview-content-grid">
        <div ref={ref} className="preview-box markdown-body">
          <ReactMarkdown components={markdownComponents}>
            {content || "Start typing markdown to preview your note..."}
          </ReactMarkdown>
        </div>

        <aside className="preview-outline">
          <h3>Outline</h3>
          {headings.length ? (
            <nav className="outline-list" aria-label="Document outline">
              {headings.map((heading) => (
                <a
                  key={heading.id}
                  href={`#${heading.id}`}
                  className="outline-link"
                  style={{ paddingLeft: `${(heading.level - 1) * 0.8}rem` }}
                >
                  {heading.text}
                </a>
              ))}
            </nav>
          ) : (
            <p className="empty-state">Add markdown headings to build a quick outline.</p>
          )}
        </aside>
      </div>
    </div>
  );
});

export default Preview;
