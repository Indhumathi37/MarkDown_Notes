import { useEffect, useState, useRef, useCallback } from "react";
import { useNotesApp } from "../context/NotesAppContext";

const BLOCK_TYPES = {
  TEXT: 'text',
  RICH_TEXT: 'rich_text',
  HEADING_1: 'heading_1',
  HEADING_2: 'heading_2',
  HEADING_3: 'heading_3',
  BULLET_LIST: 'bullet_list',
  NUMBERED_LIST: 'numbered_list',
  QUOTE: 'quote',
  CODE: 'code',
  DIVIDER: 'divider',
};

function Block({ block, onChange, onDelete, onAddBlock, isSelected, onSelect }) {
  const [content, setContent] = useState(block.content);
  const textareaRef = useRef(null);
  const debounceRef = useRef(null);

  useEffect(() => {
    setContent(block.content);
  }, [block.content]);

  useEffect(() => {
    if (isSelected && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [isSelected]);

  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  const handleChange = (value) => {
    setContent(value);
    debouncedUpdate(value);
  };

  const handleSave = () => {
    // Immediate save
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    onChange(block.id, content);
    // Visual feedback could be added here
  };

  const handleBlur = () => {
    // Save immediately when losing focus
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    onChange(block.id, content);
  };

  const handleKeyDown = (e) => {
    // Rich text keyboard shortcuts
    if (e.ctrlKey || e.metaKey) {
      switch (e.key) {
        case 'b':
          e.preventDefault();
          insertFormatting('**', '**');
          return;
        case 'i':
          e.preventDefault();
          insertFormatting('*', '*');
          return;
        case 'k':
          e.preventDefault();
          insertFormatting('[', '](url)');
          return;
        case 's':
          e.preventDefault();
          handleSave();
          return;
      }
    }
  };

  const insertFormatting = (before, after = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = content.substring(start, end);
    const newContent = content.substring(0, start) + before + selectedText + after + content.substring(end);

    setContent(newContent);
    onChange(block.id, newContent);

    // Reset cursor position
    setTimeout(() => {
      textarea.focus();
      const newCursorPos = start + before.length + selectedText.length + after.length;
      textarea.setSelectionRange(newCursorPos, newCursorPos);
    }, 0);
  };

  const renderBlock = () => {
    switch (block.type) {
      case BLOCK_TYPES.RICH_TEXT:
        return (
          <div className="rich-text-display">
            {content ? (
              <div
                className="block-rich-text"
                dangerouslySetInnerHTML={{ __html: renderRichText(content) }}
              />
            ) : (
              <div className="block-placeholder">Click to start typing...</div>
            )}
          </div>
        );
      case BLOCK_TYPES.HEADING_1:
        return <h1 className="block-heading-1">{content || 'Heading 1'}</h1>;
      case BLOCK_TYPES.HEADING_2:
        return <h2 className="block-heading-2">{content || 'Heading 2'}</h2>;
      case BLOCK_TYPES.HEADING_3:
        return <h3 className="block-heading-3">{content || 'Heading 3'}</h3>;
      case BLOCK_TYPES.BULLET_LIST:
        return <div className="block-list-item">• {content || 'List item'}</div>;
      case BLOCK_TYPES.NUMBERED_LIST:
        return <div className="block-list-item numbered">1. {content || 'List item'}</div>;
      case BLOCK_TYPES.QUOTE:
        return <blockquote className="block-quote">{content || 'Quote'}</blockquote>;
      case BLOCK_TYPES.CODE:
        return <pre className="block-code"><code>{content || 'Code block'}</code></pre>;
      case BLOCK_TYPES.DIVIDER:
        return <hr className="block-divider" />;
      default:
        return <p className="block-text">{content || 'Click to start typing...'}</p>;
    }
  };

  const renderRichText = (text) => {
    if (!text) return '';

    // Simple markdown parsing for rich text
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`(.*?)`/g, '<code>$1</code>')
      .replace(/~~(.*?)~~/g, '<del>$1</del>')
      .replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2">$1</a>')
      .replace(/\n/g, '<br>');
  };

  return (
    <div
      className={`block ${isSelected ? 'selected' : ''} ${block.type}`}
      onClick={() => onSelect(block.id)}
    >
      <div className="block-content">
        {isSelected ? (
          <div className="block-editor-container">
            <textarea
              ref={textareaRef}
              value={content}
              onChange={(e) => handleChange(e.target.value)}
              onBlur={handleBlur}
              onKeyDown={handleKeyDown}
              className="block-editor"
              placeholder="Start typing..."
              rows={Math.max(1, content.split('\n').length)}
            />
            {block.type === BLOCK_TYPES.RICH_TEXT && (
              <div className="formatting-toolbar">
                <button onClick={() => insertFormatting('**', '**')} title="Bold (Ctrl+B)">B</button>
                <button onClick={() => insertFormatting('*', '*')} title="Italic (Ctrl+I)">I</button>
                <button onClick={() => insertFormatting('`', '`')} title="Code">`</button>
                <button onClick={() => insertFormatting('~~', '~~')} title="Strikethrough">S</button>
                <button onClick={() => insertFormatting('[', '](url)')} title="Link (Ctrl+K)">🔗</button>
              </div>
            )}
          </div>
        ) : (
          renderBlock()
        )}
      </div>

      {isSelected && (
        <div className="block-actions">
          <button onClick={handleSave} className="save-btn" title="Save (Ctrl+S)">💾 Save</button>
          <select
            value={block.type}
            onChange={(e) => onChange(block.id, content, e.target.value)}
            className="block-type-selector"
          >
            <option value={BLOCK_TYPES.TEXT}>Text</option>
            <option value={BLOCK_TYPES.RICH_TEXT}>Rich Text</option>
            <option value={BLOCK_TYPES.HEADING_1}>Heading 1</option>
            <option value={BLOCK_TYPES.HEADING_2}>Heading 2</option>
            <option value={BLOCK_TYPES.HEADING_3}>Heading 3</option>
            <option value={BLOCK_TYPES.BULLET_LIST}>Bullet List</option>
            <option value={BLOCK_TYPES.NUMBERED_LIST}>Numbered List</option>
            <option value={BLOCK_TYPES.QUOTE}>Quote</option>
            <option value={BLOCK_TYPES.CODE}>Code</option>
            <option value={BLOCK_TYPES.DIVIDER}>Divider</option>
          </select>
          <button onClick={() => onAddBlock(block.id)} className="block-add-btn">+</button>
          <button onClick={() => onDelete(block.id)} className="block-delete-btn">×</button>
        </div>
      )}
    </div>
  );
}

function BlockEditor({ note, onChange }) {
  const [blocks, setBlocks] = useState([]);
  const [selectedBlockId, setSelectedBlockId] = useState(null);

  useEffect(() => {
    if (note?.content) {
      // Convert markdown content to blocks (simplified)
      const lines = note.content.split('\n');
      const parsedBlocks = lines.map((line, index) => {
        let type = BLOCK_TYPES.TEXT;
        let content = line;

        if (line.startsWith('# ')) {
          type = BLOCK_TYPES.HEADING_1;
          content = line.substring(2);
        } else if (line.startsWith('## ')) {
          type = BLOCK_TYPES.HEADING_2;
          content = line.substring(3);
        } else if (line.startsWith('### ')) {
          type = BLOCK_TYPES.HEADING_3;
          content = line.substring(4);
        } else if (line.startsWith('- ')) {
          type = BLOCK_TYPES.BULLET_LIST;
          content = line.substring(2);
        } else if (line.startsWith('> ')) {
          type = BLOCK_TYPES.QUOTE;
          content = line.substring(2);
        } else if (line.trim() === '---') {
          type = BLOCK_TYPES.DIVIDER;
          content = '';
        }

        return {
          id: `block-${index}`,
          type,
          content: content.trim(),
        };
      });

      setBlocks(parsedBlocks.length > 0 ? parsedBlocks : [{ id: 'block-0', type: BLOCK_TYPES.RICH_TEXT, content: '' }]);
    } else {
      setBlocks([{ id: 'block-0', type: BLOCK_TYPES.RICH_TEXT, content: '' }]);
    }
  }, [note?.id, note?.content]);

  const handleBlockChange = (blockId, content, newType) => {
    setBlocks(prev => prev.map(block =>
      block.id === blockId
        ? { ...block, content, type: newType || block.type }
        : block
    ));
    updateNoteContent();
  };

  const handleAddBlock = (afterBlockId) => {
    const newBlock = {
      id: `block-${Date.now()}`,
      type: BLOCK_TYPES.RICH_TEXT,
      content: '',
    };

    setBlocks(prev => {
      const index = prev.findIndex(block => block.id === afterBlockId);
      const newBlocks = [...prev];
      newBlocks.splice(index + 1, 0, newBlock);
      return newBlocks;
    });

    setSelectedBlockId(newBlock.id);
  };

  const handleDeleteBlock = (blockId) => {
    if (blocks.length === 1) return; // Don't delete the last block

    setBlocks(prev => prev.filter(block => block.id !== blockId));
    setSelectedBlockId(null);
    updateNoteContent();
  };

  const updateNoteContent = () => {
    // Convert blocks back to markdown
    const markdown = blocks.map(block => {
      switch (block.type) {
        case BLOCK_TYPES.HEADING_1:
          return `# ${block.content}`;
        case BLOCK_TYPES.HEADING_2:
          return `## ${block.content}`;
        case BLOCK_TYPES.HEADING_3:
          return `### ${block.content}`;
        case BLOCK_TYPES.BULLET_LIST:
          return `- ${block.content}`;
        case BLOCK_TYPES.NUMBERED_LIST:
          return `1. ${block.content}`;
        case BLOCK_TYPES.QUOTE:
          return `> ${block.content}`;
        case BLOCK_TYPES.CODE:
          return `\`\`\`\n${block.content}\n\`\`\``;
        case BLOCK_TYPES.DIVIDER:
          return '---';
        default:
          return block.content;
      }
    }).join('\n\n');

    if (note) {
      onChange({ title: note.title, content: markdown, tags: note.tags });
    }
  };

  return (
    <div className="block-editor">
      {blocks.map((block) => (
        <Block
          key={block.id}
          block={block}
          onChange={handleBlockChange}
          onDelete={handleDeleteBlock}
          onAddBlock={handleAddBlock}
          isSelected={selectedBlockId === block.id}
          onSelect={setSelectedBlockId}
        />
      ))}
    </div>
  );
}

export default BlockEditor;