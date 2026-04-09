import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useNotesApp } from "../context/NotesAppContext";

const DEFAULT_TEMPLATES = [
  {
    id: 'meeting',
    name: 'Meeting Notes',
    description: 'Structured template for meeting notes',
    content: `# Meeting Notes

## Agenda
- Item 1
- Item 2
- Item 3

## Attendees
- Person 1
- Person 2

## Discussion
- Topic 1
- Topic 2

## Decisions
- Decision 1
- Decision 2

## Action Items
- [ ] Action 1 - Owner
- [ ] Action 2 - Owner

## Next Steps
- Follow up 1
- Follow up 2`,
    tags: ['meeting', 'work']
  },
  {
    id: 'journal',
    name: 'Daily Journal',
    description: 'Personal daily reflection template',
    content: `# Daily Journal - ${new Date().toLocaleDateString()}

## Wins
- What went well today?

## Challenges
- What was difficult?

## Learnings
- What did I learn?

## Tomorrow
- What do I want to accomplish?
- How will I feel successful?

## Gratitude
- What am I grateful for today?`,
    tags: ['journal', 'personal']
  },
  {
    id: 'project',
    name: 'Project Plan',
    description: 'Template for planning new projects',
    content: `# Project Plan: [Project Name]

## Overview
Brief description of the project and its goals.

## Objectives
- Objective 1
- Objective 2
- Objective 3

## Scope
### In Scope
- Feature 1
- Feature 2

### Out of Scope
- Feature X
- Feature Y

## Timeline
- Phase 1: [Date] - [Date]
- Phase 2: [Date] - [Date]
- Phase 3: [Date] - [Date]

## Resources Needed
- Team members
- Tools/Software
- Budget

## Risks & Mitigation
- Risk 1: Mitigation strategy
- Risk 2: Mitigation strategy

## Success Criteria
- Criteria 1
- Criteria 2
- Criteria 3`,
    tags: ['project', 'planning']
  },
  {
    id: 'book',
    name: 'Book Notes',
    description: 'Template for taking notes while reading',
    content: `# Book Notes: [Book Title] by [Author]

## Book Details
- **Author**: [Author Name]
- **Genre**: [Genre]
- **Published**: [Year]
- **Started Reading**: ${new Date().toLocaleDateString()}

## Key Takeaways
- Takeaway 1
- Takeaway 2
- Takeaway 3

## Favorite Quotes
> "Quote 1" - Page X

> "Quote 2" - Page Y

## Chapter Summaries
### Chapter 1
Summary of chapter 1

### Chapter 2
Summary of chapter 2

## Personal Reflections
- How does this relate to my life?
- What questions does this raise?

## Rating
⭐⭐⭐⭐⭐ / 5

## Would Recommend?
Yes/No - Reasoning`,
    tags: ['book', 'reading', 'notes']
  }
];

function TemplatesPage() {
  const navigate = useNavigate();
  const { handleCreateNote } = useNotesApp();
  const [customTemplates, setCustomTemplates] = useState(() => {
    const saved = localStorage.getItem('markdown_notes_templates');
    return saved ? JSON.parse(saved) : [];
  });

  const useTemplate = (template) => {
    const newNote = {
      title: template.name,
      content: template.content,
      tags: template.tags || []
    };

    // Create the note and navigate to editor
    handleCreateNote();
    // Note: In a full implementation, we'd need to pass the template content to the editor
    navigate('/editor');
  };

  const saveAsTemplate = (note) => {
    const template = {
      id: `custom-${Date.now()}`,
      name: `${note.title} (Template)`,
      description: 'Custom template',
      content: note.content,
      tags: note.tags
    };

    const updatedTemplates = [...customTemplates, template];
    setCustomTemplates(updatedTemplates);
    localStorage.setItem('markdown_notes_templates', JSON.stringify(updatedTemplates));
  };

  const allTemplates = [...DEFAULT_TEMPLATES, ...customTemplates];

  return (
    <div className="templates-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">Templates</span>
          <h2>Note Templates</h2>
          <p>Start with pre-built templates or create your own reusable templates.</p>
        </div>
      </div>

      <div className="templates-grid">
        {allTemplates.map((template) => (
          <div key={template.id} className="template-card">
            <div className="template-header">
              <h3>{template.name}</h3>
              <p className="template-description">{template.description}</p>
            </div>

            <div className="template-preview">
              <pre>{template.content.slice(0, 200)}{template.content.length > 200 ? '...' : ''}</pre>
            </div>

            <div className="template-tags">
              {template.tags.map((tag, index) => (
                <span key={index} className="tag-chip">{tag}</span>
              ))}
            </div>

            <div className="template-actions">
              <button
                className="primary-btn"
                onClick={() => useTemplate(template)}
              >
                Use Template
              </button>
            </div>
          </div>
        ))}
      </div>

      {allTemplates.length === 0 && (
        <div className="empty-templates">
          <p>No templates available. Create your first template from an existing note!</p>
        </div>
      )}
    </div>
  );
}

export default TemplatesPage;