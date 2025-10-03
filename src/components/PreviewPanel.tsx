import React from 'react';

interface ConversationData {
  title: string;
  messages: Array<{
    role: 'user' | 'assistant';
    content: string;
  }>;
}

interface PreviewPanelProps {
  markdown: string;
  conversationData: ConversationData | null;
  onDownload: () => void;
}

const PreviewPanel: React.FC<PreviewPanelProps> = ({
  markdown,
  conversationData,
  onDownload,
}) => {
  const [showRaw, setShowRaw] = React.useState(false);

  const renderPreview = () => {
    if (showRaw) {
      return (
        <pre className="raw-markdown">{markdown}</pre>
      );
    }

    const lines = markdown.split('\n');
    const elements: React.ReactNode[] = [];
    let key = 0;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      
      if (line.startsWith('# ')) {
        elements.push(<h1 key={key++}>{line.substring(2)}</h1>);
      } else if (line.startsWith('### ')) {
        elements.push(<h3 key={key++}>{line.substring(4)}</h3>);
      } else if (line === '---') {
        elements.push(<hr key={key++} />);
      } else if (line.startsWith('*') && line.endsWith('*')) {
        elements.push(<p key={key++} className="metadata"><em>{line.substring(1, line.length - 1)}</em></p>);
      } else if (line.trim()) {
        // Parse bold and other inline formatting
        const parts = line.split(/(\*\*.*?\*\*)/g);
        const formatted = parts.map((part, idx) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return <strong key={idx}>{part.substring(2, part.length - 2)}</strong>;
          }
          return part;
        });
        elements.push(<p key={key++}>{formatted}</p>);
      } else {
        elements.push(<br key={key++} />);
      }
    }

    return <div className="formatted-preview">{elements}</div>;
  };

  return (
    <div className="preview-panel">
      <div className="preview-header">
        <div className="preview-info">
          <h2>Preview</h2>
          {conversationData && (
            <span className="message-count">
              {conversationData.messages.length} messages
            </span>
          )}
        </div>
        <div className="preview-actions">
          <button
            className="toggle-button"
            onClick={() => setShowRaw(!showRaw)}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="16 18 22 12 16 6"></polyline>
              <polyline points="8 6 2 12 8 18"></polyline>
            </svg>
            {showRaw ? 'Formatted' : 'Raw'}
          </button>
          <button
            className="download-button"
            onClick={onDownload}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="7 10 12 15 17 10"></polyline>
              <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
            Download
          </button>
        </div>
      </div>
      <div className="preview-content">
        {renderPreview()}
      </div>
    </div>
  );
};

export default PreviewPanel;
