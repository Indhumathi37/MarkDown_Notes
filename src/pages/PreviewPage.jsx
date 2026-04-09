import { useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { jsPDF } from "jspdf";
import Preview from "../components/Preview";
import { useNotesApp } from "../context/NotesAppContext";

function PreviewPage() {
  const navigate = useNavigate();
  const previewRef = useRef(null);
  const [previewMode, setPreviewMode] = useState('markdown'); // 'markdown' or 'pdf'
  const [pdfUrl, setPdfUrl] = useState(null);
  const {
    handleCopyMarkdown,
    handleExportPdf,
    handleExportNoteAsFile,
    selectedNote,
  } = useNotesApp();

  // Cleanup PDF URL when component unmounts or note changes
  useEffect(() => {
    return () => {
      if (pdfUrl) {
        URL.revokeObjectURL(pdfUrl);
      }
    };
  }, [pdfUrl]);

  // Reset to markdown mode when note changes
  useEffect(() => {
    if (pdfUrl) {
      URL.revokeObjectURL(pdfUrl);
      setPdfUrl(null);
    }
    setPreviewMode('markdown');
  }, [selectedNote?.id]);

  const handlePreviewPdf = async () => {
    if (!selectedNote) return;

    try {
      // Generate PDF blob for preview
      const pdf = new jsPDF("p", "mm", "a4");
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 20;
      const contentWidth = pageWidth - (margin * 2);
      let yPosition = margin;

      // Add title
      pdf.setFontSize(18);
      pdf.setFont("helvetica", "bold");
      const titleLines = pdf.splitTextToSize(selectedNote.title || "Untitled Note", contentWidth);
      pdf.text(titleLines, margin, yPosition);
      yPosition += titleLines.length * 7 + 10;

      // Add metadata
      pdf.setFontSize(10);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(100, 100, 100);
      const createdDate = new Date(selectedNote.createdAt).toLocaleDateString();
      const updatedDate = new Date(selectedNote.updatedAt).toLocaleDateString();
      pdf.text(`Created: ${createdDate} | Updated: ${updatedDate}`, margin, yPosition);
      yPosition += 15;

      // Add content
      pdf.setFontSize(12);
      pdf.setTextColor(0, 0, 0);
      pdf.setFont("helvetica", "normal");

      const content = selectedNote.content || "";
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
          yPosition += 5;
          continue;
        }

        pdf.setFontSize(fontSize);
        pdf.setFont("helvetica", fontWeight);

        const textLines = pdf.splitTextToSize(processedLine, contentWidth);
        pdf.text(textLines, margin, yPosition);
        yPosition += textLines.length * (fontSize * 0.4) + 3;
      }

      // Generate blob URL for preview
      const pdfBlob = pdf.output('blob');
      const url = URL.createObjectURL(pdfBlob);
      setPdfUrl(url);
      setPreviewMode('pdf');

    } catch (error) {
      console.error("PDF preview error:", error);
      // Fallback to export
      handleExportPdf(previewRef.current, selectedNote);
    }
  };

  const handleTogglePreviewMode = () => {
    if (previewMode === 'markdown') {
      handlePreviewPdf();
    } else {
      if (pdfUrl) {
        URL.revokeObjectURL(pdfUrl);
        setPdfUrl(null);
      }
      setPreviewMode('markdown');
    }
  };

  if (!selectedNote) {
    return (
      <div className="preview-page">
        <div className="page-heading">
          <div>
            <span className="eyebrow">Preview</span>
            <h2>No Note Selected</h2>
            <p>Select a note from the sidebar to preview it here.</p>
          </div>
          <div className="page-actions">
            <button className="secondary-btn" onClick={() => navigate("/editor")}>
              Open Editor
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="preview-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">Review</span>
          <h2>Preview</h2>
          <p>View your markdown note in rendered format with outline and export options.</p>
        </div>
        <div className="page-actions">
          <button className="ghost-btn" onClick={() => navigate("/editor")}>
            Edit Note
          </button>
          <button className="ghost-btn" onClick={handleCopyMarkdown}>
            Copy Markdown
          </button>
          <button 
            className={`ghost-btn ${previewMode === 'pdf' ? 'active' : ''}`} 
            onClick={handleTogglePreviewMode}
            title={previewMode === 'markdown' ? 'Preview as PDF' : 'Preview as Markdown'}
          >
            {previewMode === 'markdown' ? '👁️ PDF Preview' : '📝 Markdown Preview'}
          </button>
          <button className="ghost-btn" onClick={() => handleExportNoteAsFile(selectedNote)} title="Download this note as a .md file">
            📄 Export as .md
          </button>
          <button className="secondary-btn" onClick={() => handleExportPdf(previewRef.current, selectedNote)} title="Export this note as a formatted PDF">
            📄 Export PDF
          </button>
        </div>
      </div>

      <div className="section-card preview-page-card">
        {previewMode === 'markdown' ? (
          <Preview ref={previewRef} note={selectedNote} />
        ) : (
          <div className="pdf-preview-container">
            <div className="pdf-preview-header">
              <h3>PDF Preview</h3>
              <p>This is how your note will look when exported as PDF</p>
            </div>
            {pdfUrl && (
              <iframe
                src={pdfUrl}
                className="pdf-preview-iframe"
                title="PDF Preview"
                width="100%"
                height="600px"
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default PreviewPage;

