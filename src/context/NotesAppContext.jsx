import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";

const NOTES_STORAGE_KEY = "markdown_notes_app_notes";
const THEME_STORAGE_KEY = "markdown_notes_app_theme";
const AUTH_STORAGE_KEY = "markdown_notes_app_auth";
const USERS_STORAGE_KEY = "markdown_notes_app_users";
const SETTINGS_STORAGE_KEY = "markdown_notes_app_settings";
const SELECTED_NOTE_STORAGE_KEY = "markdown_notes_app_selected_note";

const NotesAppContext = createContext(null);

const createEmptyNote = () => ({
  id: crypto.randomUUID(),
  title: "",
  content: "",
  tags: [],
  pinned: false,
  type: "page", // "page" or "folder"
  parentId: null,
  createdAt: Date.now(),
  updatedAt: Date.now(),
});

const normalizeNote = (note) => ({
  ...createEmptyNote(),
  ...note,
  tags: Array.isArray(note?.tags) ? note.tags : [],
  pinned: Boolean(note?.pinned),
  type: note?.type ?? "page",
  parentId: note?.parentId ?? null,
  createdAt: note?.createdAt ?? note?.updatedAt ?? Date.now(),
  updatedAt: note?.updatedAt ?? Date.now(),
});

export const formatTimestamp = (value) => {
  if (!value) return "-";
  return new Date(value).toLocaleString();
};

export function NotesAppProvider({ children }) {
  const [notes, setNotes] = useState(() => {
    const saved = localStorage.getItem(NOTES_STORAGE_KEY);
    if (!saved) return [];

    try {
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed) || parsed.length === 0) return [];
      return parsed.map((note) => normalizeNote(note));
    } catch {
      return [];
    }
  });

  const [selectedNoteId, setSelectedNoteId] = useState(() => {
    const saved = localStorage.getItem(SELECTED_NOTE_STORAGE_KEY);
    return saved ?? null;
  });
  const [draftNote, setDraftNote] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [tagFilter, setTagFilter] = useState("all");
  const [showPinnedOnly, setShowPinnedOnly] = useState(false);
  const [sortMode, setSortMode] = useState("updated");
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem(THEME_STORAGE_KEY) === "dark");
  const [toast, setToast] = useState("");
  const [saveStatus, setSaveStatus] = useState("Saved locally");
  const [lastSavedAt, setLastSavedAt] = useState(() => Date.now());

  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!saved) return null;

    try {
      const parsed = JSON.parse(saved);
      return parsed?.email ? parsed : null;
    } catch {
      return null;
    }
  });

  const [users, setUsers] = useState(() => {
    const saved = localStorage.getItem(USERS_STORAGE_KEY);
    if (!saved) return {};

    try {
      const parsed = JSON.parse(saved);
      return typeof parsed === "object" && parsed !== null ? parsed : {};
    } catch {
      return {};
    }
  });

  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!saved) return { editorFontSize: 16, showLineNumbers: false };

    try {
      const parsed = JSON.parse(saved);
      return {
        editorFontSize: parsed.editorFontSize ?? 16,
        showLineNumbers: parsed.showLineNumbers ?? false,
      };
    } catch {
      return { editorFontSize: 16, showLineNumbers: false };
    }
  });

  useEffect(() => {
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    if (selectedNoteId && notes.some((note) => note.id === selectedNoteId)) {
      localStorage.setItem(SELECTED_NOTE_STORAGE_KEY, selectedNoteId);
      return;
    }

    const fallbackId = notes[0]?.id ?? null;
    if (fallbackId) {
      setSelectedNoteId(fallbackId);
      localStorage.setItem(SELECTED_NOTE_STORAGE_KEY, fallbackId);
    } else {
      localStorage.removeItem(SELECTED_NOTE_STORAGE_KEY);
    }
  }, [notes, selectedNoteId]);

  useEffect(() => {
    localStorage.setItem(THEME_STORAGE_KEY, darkMode ? "dark" : "light");
    document.body.classList.toggle("dark", darkMode);
  }, [darkMode]);

  useEffect(() => {
    if (user) {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  }, [settings]);

  const showToast = (message) => setToast(message);

  const login = ({ email, password }) => {
    const key = email.trim().toLowerCase();
    const account = users[key];
    if (!account || account.password !== password) return false;

    setUser({ email: account.email, name: account.name });
    setSaveStatus("Signed in");
    showToast("Welcome back!");
    return true;
  };

  const register = ({ name, email, password }) => {
    const key = email.trim().toLowerCase();
    if (!name || !email || !password || users[key]) return false;

    const account = {
      name: name.trim(),
      email: email.trim(),
      password,
      createdAt: Date.now(),
    };

    setUsers((prev) => ({ ...prev, [key]: account }));
    setUser({ email: account.email, name: account.name });
    setSaveStatus("Account created");
    showToast("Account registered");
    return true;
  };

  const logout = () => {
    setUser(null);
    setSaveStatus("Signed out");
    setToast("Logged out successfully");
  };

  const updateProfile = ({ name }) => {
    if (!user) return false;
    const key = user.email.toLowerCase();
    setUser((prev) => ({ ...prev, name: name.trim() }));
    setUsers((prev) => ({ ...prev, [key]: { ...prev[key], name: name.trim() } }));
    showToast("Profile updated");
    return true;
  };

  const updateSettings = (nextSettings) => {
    setSettings((prev) => ({ ...prev, ...nextSettings }));
    showToast("Settings saved");
  };

  const selectedNote = useMemo(
    () => notes.find((note) => note.id === selectedNoteId) ?? null,
    [notes, selectedNoteId]
  );

  const filteredNotes = useMemo(() => {
    const query = searchText.trim().toLowerCase();

    return notes
      .filter((note) => {
        if (showPinnedOnly && !note.pinned) return false;
        if (tagFilter !== "all" && !note.tags.includes(tagFilter)) return false;
        if (!query) return true;

        return (
          note.title.toLowerCase().includes(query) ||
          note.content.toLowerCase().includes(query) ||
          note.tags.some((tag) => tag.toLowerCase().includes(query))
        );
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        if (sortMode === "title") return a.title.localeCompare(b.title);
        if (sortMode === "created") return b.createdAt - a.createdAt;
        return b.updatedAt - a.updatedAt;
      });
  }, [notes, searchText, showPinnedOnly, tagFilter, sortMode]);

  const availableTags = useMemo(() => {
    const allTags = notes.flatMap((note) => note.tags);
    return Array.from(new Set(allTags)).sort((a, b) => a.localeCompare(b));
  }, [notes]);

  const stats = useMemo(() => {
    const total = notes.length;
    const pinned = notes.filter((note) => note.pinned).length;
    const tagged = notes.filter((note) => note.tags.length > 0).length;
    const words = notes.reduce((count, note) => {
      const trimmed = note.content.trim();
      return count + (trimmed ? trimmed.split(/\s+/).length : 0);
    }, 0);

    return { total, pinned, tagged, words };
  }, [notes]);

  const pagesHierarchy = useMemo(() => {
    const buildHierarchy = (parentId = null, level = 0) => {
      return notes
        .filter((note) => note.parentId === parentId)
        .sort((a, b) => {
          // Folders first, then by title
          if (a.type !== b.type) return a.type === "folder" ? -1 : 1;
          return a.title.localeCompare(b.title);
        })
        .map((note) => ({
          ...note,
          level,
          children: buildHierarchy(note.id, level + 1),
        }));
    };

    return buildHierarchy();
  }, [notes]);

  const handleCreateNote = (parentId = null) => {
    const newNote = {
      ...createEmptyNote(),
      parentId,
    };
    setNotes((prev) => [newNote, ...prev]);
    setSelectedNoteId(newNote.id);
    setSaveStatus("Note created");
    showToast("New note created");
  };

  const handleCreateFolder = (parentId = null) => {
    const folderName = prompt("Enter folder name:", "New Folder");
    if (!folderName || folderName.trim() === "") {
      showToast("Folder creation cancelled");
      return null;
    }

    const newFolder = {
      ...createEmptyNote(),
      type: "folder",
      title: folderName.trim(),
      content: "",
      parentId,
    };
    setNotes((prev) => [newFolder, ...prev]);
    setSelectedNoteId(newFolder.id);
    setSaveStatus("Folder created");
    showToast(`Folder "${folderName.trim()}" created`);
    return newFolder.id;
  };

  const handleRenameFolder = (folderId, newTitle) => {
    if (!newTitle || newTitle.trim() === "") {
      showToast("Folder name cannot be empty");
      return;
    }

    setNotes((prev) =>
      prev.map((note) =>
        note.id === folderId
          ? { ...note, title: newTitle.trim(), updatedAt: Date.now() }
          : note
      )
    );
    showToast(`Folder renamed to "${newTitle.trim()}"`);
  };

  const handleDeleteNote = (id) => {
    setNotes((prev) => {
      const next = prev.filter((note) => note.id !== id);

      if (id === selectedNoteId) {
        setSelectedNoteId(next[0]?.id ?? null);
      }

      return next;
    });

    setSaveStatus("Note removed");
    showToast("Note deleted");
  };

  const handleUpdateNote = async ({ title, content, tags }) => {
    if (!selectedNote) return;

    setNotes((prev) =>
      prev.map((note) =>
        note.id === selectedNote.id
          ? {
              ...note,
              title: title || "Untitled Note",
              content,
              tags: Array.isArray(tags) ? tags : note.tags,
              updatedAt: Date.now(),
            }
          : note
      )
    );

    setLastSavedAt(Date.now());
    setSaveStatus("Saved locally");
    showToast("Note saved successfully");
  };

  const handleDuplicateNote = () => {
    if (!selectedNote) return;

    const duplicate = {
      ...selectedNote,
      id: crypto.randomUUID(),
      title: `${selectedNote.title} (Copy)`,
      pinned: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    setNotes((prev) => [duplicate, ...prev]);
    setSelectedNoteId(duplicate.id);
    setSaveStatus("Note duplicated");
    showToast("Copy created");
  };

  const handleClearNote = () => {
    if (!selectedNote) return;
    handleUpdateNote({ title: selectedNote.title, content: "", tags: selectedNote.tags });
    showToast("Note content cleared");
  };

  const handleTogglePinned = () => {
    if (!selectedNote) return;

    const nextPinned = !selectedNote.pinned;
    setNotes((prev) =>
      prev.map((note) =>
        note.id === selectedNote.id ? { ...note, pinned: nextPinned, updatedAt: Date.now() } : note
      )
    );

    setLastSavedAt(Date.now());
    setSaveStatus(nextPinned ? "Pinned note saved" : "Unpinned note saved");
    showToast(nextPinned ? "Note pinned" : "Note unpinned");
  };

  const handleCopyMarkdown = async () => {
    if (!selectedNote) return false;

    try {
      await navigator.clipboard.writeText(selectedNote.content);
      showToast("Markdown copied");
      return true;
    } catch {
      showToast("Clipboard unavailable");
      return false;
    }
  };

  const handleExportPdf = async (element, note) => {
    if (!note) return;

    // Prompt user for custom filename
    const defaultName = note.title.replace(/[^a-zA-Z0-9\s\-_]/g, "").trim() || "untitled_note";
    const customName = prompt("Enter PDF filename (without extension):", defaultName);

    if (!customName) return; // User cancelled

    const safeFilename = customName
      .replace(/[^a-zA-Z0-9\s\-_]/g, "_")
      .replace(/\s+/g, "_")
      .replace(/_+/g, "_")
      .replace(/^_+|_+$/g, "")
      .toLowerCase()
      || "note";

    try {
      const pdf = new jsPDF("p", "mm", "a4");
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 20;
      const contentWidth = pageWidth - (margin * 2);
      let yPosition = margin;

      // Add title
      pdf.setFontSize(18);
      pdf.setFont("helvetica", "bold");
      const titleLines = pdf.splitTextToSize(note.title || "Untitled Note", contentWidth);
      pdf.text(titleLines, margin, yPosition);
      yPosition += titleLines.length * 7 + 10;

      // Add metadata
      pdf.setFontSize(10);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(100, 100, 100);
      const createdDate = new Date(note.createdAt).toLocaleDateString();
      const updatedDate = new Date(note.updatedAt).toLocaleDateString();
      pdf.text(`Created: ${createdDate} | Updated: ${updatedDate}`, margin, yPosition);
      yPosition += 15;

      // Add content
      pdf.setFontSize(12);
      pdf.setTextColor(0, 0, 0);
      pdf.setFont("helvetica", "normal");

      const content = note.content || "";
      const lines = content.split('\n');

      for (const line of lines) {
        if (yPosition > pageHeight - margin - 20) {
          pdf.addPage();
          yPosition = margin;
        }

        let processedLine = line;
        let fontSize = 12;
        let fontWeight = "normal";

        // Handle markdown headers
        if (line.startsWith('# ')) {
          processedLine = line.substring(2);
          fontSize = 16;
          fontWeight = "bold";
        } else if (line.startsWith('## ')) {
          processedLine = line.substring(3);
          fontSize = 14;
          fontWeight = "bold";
        } else if (line.startsWith('### ')) {
          processedLine = line.substring(4);
          fontSize = 13;
          fontWeight = "bold";
        } else if (line.startsWith('- ')) {
          processedLine = "• " + line.substring(2);
        } else if (line.trim() === '') {
          yPosition += 5; // Add some space for empty lines
          continue;
        }

        pdf.setFontSize(fontSize);
        pdf.setFont("helvetica", fontWeight);

        const textLines = pdf.splitTextToSize(processedLine, contentWidth);
        pdf.text(textLines, margin, yPosition);
        yPosition += textLines.length * (fontSize * 0.4) + 3;
      }

      pdf.save(`${safeFilename}.pdf`);
      showToast(`PDF exported as "${safeFilename}.pdf"`);

    } catch (error) {
      console.error("PDF export error:", error);
      showToast("Error exporting PDF. Please try again.");

      // Fallback to the old method if new method fails
      if (element) {
        const canvas = await html2canvas(element, {
          scale: 2,
          backgroundColor: darkMode ? "#0f172a" : "#ffffff",
          useCORS: true,
        });

        const image = canvas.toDataURL("image/png");
        const pdf = new jsPDF("p", "mm", "a4");
        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();
        const imageWidth = pageWidth - 20;
        const imageHeight = (canvas.height * imageWidth) / canvas.width;

        let remainingHeight = imageHeight;
        let yPosition = 10;

        pdf.addImage(image, "PNG", 10, yPosition, imageWidth, imageHeight);
        remainingHeight -= pageHeight - 20;

        while (remainingHeight > 0) {
          pdf.addPage();
          yPosition = remainingHeight - imageHeight + 10;
          pdf.addImage(image, "PNG", 10, yPosition, imageWidth, imageHeight);
          remainingHeight -= pageHeight - 20;
        }

        pdf.save(`${safeFilename}.pdf`);
        showToast(`PDF exported as "${safeFilename}.pdf" (fallback method)`);
      }
    }
  };

  const handleExportNoteAsFile = (note) => {
    if (!note) return;

    // Prompt user for custom filename
    const defaultName = note.title.replace(/[^a-zA-Z0-9\s\-_]/g, "").trim() || "untitled_note";
    const customName = prompt("Enter filename (without extension):", defaultName);

    if (!customName) return; // User cancelled

    const content = note.content || "";
    const blob = new Blob([content], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;

    // Sanitize filename: remove invalid characters and ensure it's safe
    const safeFilename = customName
      .replace(/[^a-zA-Z0-9\s\-_]/g, "_") // Replace invalid chars with underscore
      .replace(/\s+/g, "_") // Replace spaces with underscore
      .replace(/_+/g, "_") // Replace multiple underscores with single
      .replace(/^_+|_+$/g, "") // Remove leading/trailing underscores
      .toLowerCase()
      || "note";

    link.download = `${safeFilename}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast(`Note exported as "${safeFilename}.md"`);
  };

  const handleImportNoteFromFile = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".md,.markdown,.txt";
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;

      // Check file size (limit to 10MB)
      if (file.size > 10 * 1024 * 1024) {
        showToast("File too large. Maximum size is 10MB.");
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target.result;

        // Extract title from filename, removing extension and cleaning up
        const title = file.name
          .replace(/\.(md|markdown|txt)$/i, "")
          .replace(/_/g, " ")
          .replace(/\b\w/g, l => l.toUpperCase()); // Title case

        const newNote = {
          ...createEmptyNote(),
          title,
          content,
          updatedAt: Date.now(),
        };

        setNotes(prev => [...prev, newNote]);
        setSelectedNoteId(newNote.id);
        showToast(`Note "${title}" imported successfully`);
      };

      reader.onerror = () => {
        showToast("Error reading file");
      };

      reader.readAsText(file);
    };
    input.click();
  };

  const handleExportAllNotes = () => {
    // Prompt user for custom backup filename
    const defaultName = `notes_backup_${new Date().toISOString().split('T')[0]}`;
    const customName = prompt("Enter backup filename (without extension):", defaultName);

    if (!customName) return; // User cancelled

    const notesData = {
      notes,
      exportedAt: Date.now(),
      version: "1.0",
    };

    const blob = new Blob([JSON.stringify(notesData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;

    // Sanitize filename
    const safeFilename = customName
      .replace(/[^a-zA-Z0-9\s\-_]/g, "_")
      .replace(/\s+/g, "_")
      .replace(/_+/g, "_")
      .replace(/^_+|_+$/g, "")
      .toLowerCase()
      || "notes_backup";

    link.download = `${safeFilename}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast(`All notes exported as "${safeFilename}.json"`);
  };

  const handleImportAllNotes = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;

      // Check file size (limit to 50MB for backups)
      if (file.size > 50 * 1024 * 1024) {
        showToast("Backup file too large. Maximum size is 50MB.");
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const data = JSON.parse(event.target.result);

          if (!data.notes || !Array.isArray(data.notes)) {
            showToast("Invalid backup file format. Missing notes array.");
            return;
          }

          const importedNotes = data.notes.map(note => normalizeNote(note));

          // Confirm import if there are existing notes
          if (notes.length > 0) {
            const confirmImport = window.confirm(
              `Import ${importedNotes.length} notes? This will add them to your existing ${notes.length} notes.`
            );
            if (!confirmImport) return;
          }

          setNotes(prev => [...prev, ...importedNotes]);
          showToast(`${importedNotes.length} notes imported successfully from "${file.name}"`);
        } catch (error) {
          showToast("Error importing notes. Please check the file format.");
          console.error("Import error:", error);
        }
      };

      reader.onerror = () => {
        showToast("Error reading backup file");
      };

      reader.readAsText(file);
    };
    input.click();
  };

  const handleExportAllNotesAsPdf = async () => {
    if (notes.length === 0) {
      showToast("No notes to export");
      return;
    }

    // Prompt user for custom filename
    const defaultName = `all_notes_${new Date().toISOString().split('T')[0]}`;
    const customName = prompt("Enter PDF filename (without extension):", defaultName);

    if (!customName) return; // User cancelled

    const safeFilename = customName
      .replace(/[^a-zA-Z0-9\s\-_]/g, "_")
      .replace(/\s+/g, "_")
      .replace(/_+/g, "_")
      .replace(/^_+|_+$/g, "")
      .toLowerCase()
      || "all_notes";

    try {
      const pdf = new jsPDF("p", "mm", "a4");
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 20;
      const contentWidth = pageWidth - (margin * 2);
      let yPosition = margin;
      let isFirstNote = true;

      // Sort notes by title for consistent ordering
      const sortedNotes = [...notes].sort((a, b) => a.title.localeCompare(b.title));

      for (const note of sortedNotes) {
        // Add page break between notes (except first)
        if (!isFirstNote) {
          pdf.addPage();
          yPosition = margin;
        }
        isFirstNote = false;

        // Add title
        pdf.setFontSize(18);
        pdf.setFont("helvetica", "bold");
        const titleLines = pdf.splitTextToSize(note.title || "Untitled Note", contentWidth);
        pdf.text(titleLines, margin, yPosition);
        yPosition += titleLines.length * 7 + 10;

        // Add metadata
        pdf.setFontSize(10);
        pdf.setFont("helvetica", "normal");
        pdf.setTextColor(100, 100, 100);
        const createdDate = new Date(note.createdAt).toLocaleDateString();
        const updatedDate = new Date(note.updatedAt).toLocaleDateString();
        pdf.text(`Created: ${createdDate} | Updated: ${updatedDate}`, margin, yPosition);
        yPosition += 15;

        // Add separator line
        pdf.setDrawColor(200, 200, 200);
        pdf.line(margin, yPosition, pageWidth - margin, yPosition);
        yPosition += 10;

        // Add content
        pdf.setFontSize(12);
        pdf.setTextColor(0, 0, 0);
        pdf.setFont("helvetica", "normal");

        const content = note.content || "";
        const lines = content.split('\n');

        for (const line of lines) {
          if (yPosition > pageHeight - margin - 20) {
            pdf.addPage();
            yPosition = margin;
          }

          let processedLine = line;
          let fontSize = 12;
          let fontWeight = "normal";

          // Handle markdown headers
          if (line.startsWith('# ')) {
            processedLine = line.substring(2);
            fontSize = 16;
            fontWeight = "bold";
          } else if (line.startsWith('## ')) {
            processedLine = line.substring(3);
            fontSize = 14;
            fontWeight = "bold";
          } else if (line.startsWith('### ')) {
            processedLine = line.substring(4);
            fontSize = 13;
            fontWeight = "bold";
          } else if (line.startsWith('- ')) {
            processedLine = "• " + line.substring(2);
          } else if (line.trim() === '') {
            yPosition += 5; // Add some space for empty lines
            continue;
          }

          pdf.setFontSize(fontSize);
          pdf.setFont("helvetica", fontWeight);

          const textLines = pdf.splitTextToSize(processedLine, contentWidth);
          pdf.text(textLines, margin, yPosition);
          yPosition += textLines.length * (fontSize * 0.4) + 3;
        }
      }

      pdf.save(`${safeFilename}.pdf`);
      showToast(`All ${sortedNotes.length} notes exported as "${safeFilename}.pdf"`);

    } catch (error) {
      console.error("Bulk PDF export error:", error);
      showToast("Error exporting PDF. Please try exporting individual notes.");
    }
  };

  const value = {
    notes,
    selectedNote,
    selectedNoteId,
    setSelectedNoteId,
    filteredNotes,
    searchText,
    setSearchText,
    tagFilter,
    setTagFilter,
    showPinnedOnly,
    setShowPinnedOnly,
    sortMode,
    setSortMode,
    availableTags,
    darkMode,
    setDarkMode,
    stats,
    pagesHierarchy,
    toast,
    saveStatus,
    lastSavedAt,
    showToast,
    handleCreateNote,
    handleCreateFolder,
    handleRenameFolder,
    handleDeleteNote,
    handleUpdateNote,
    handleDuplicateNote,
    handleClearNote,
    handleTogglePinned,
    handleCopyMarkdown,
    handleExportPdf,
    handleExportNoteAsFile,
    handleImportNoteFromFile,
    handleExportAllNotes,
    handleImportAllNotes,
    handleExportAllNotesAsPdf,
    user,
    login,
    register,
    logout,
    isAuthenticated: Boolean(user),
    updateProfile,
    settings,
    updateSettings,
  };

  return <NotesAppContext.Provider value={value}>{children}</NotesAppContext.Provider>;
}

export function useNotesApp() {
  const context = useContext(NotesAppContext);

  if (!context) {
    throw new Error("useNotesApp must be used within a NotesAppProvider");
  }

  return context;
}
