import { useState } from 'react';
import './App.css';
import { fetchChatGPTConversation } from './utils/chatgptScraper';
import { convertToMarkdown } from './utils/markdownConverter';
import ConversionForm from './components/ConversionForm';
import PreviewPanel from './components/PreviewPanel';

interface ConversationData {
  title: string;
  messages: Array<{
    role: 'user' | 'assistant';
    content: string;
  }>;
}

function App() {
  const [shareLink, setShareLink] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [markdown, setMarkdown] = useState<string | null>(null);
  const [conversationData, setConversationData] = useState<ConversationData | null>(null);

  const handleConvert = async () => {
    if (!shareLink.trim()) {
      setError('Please enter a ChatGPT share link');
      return;
    }

    setLoading(true);
    setError(null);
    setMarkdown(null);

    try {
      const data = await fetchChatGPTConversation(shareLink);
      setConversationData(data);
      const md = convertToMarkdown(data);
      setMarkdown(md);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to convert conversation');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!markdown) return;

    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${conversationData?.title.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'chatgpt-conversation'}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <h1>ChatGPT to Markdown</h1>
          <p>Convert ChatGPT shared conversations to Markdown files</p>
          {!import.meta.env.PROD && (
            <div className="dev-notice">
              ℹ️ Development mode: Using CORS proxy (may be slower)
            </div>
          )}
        </header>

        <ConversionForm
          shareLink={shareLink}
          setShareLink={setShareLink}
          onConvert={handleConvert}
          loading={loading}
        />

        {error && (
          <div className="error-message">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
            {error}
          </div>
        )}

        {markdown && (
          <PreviewPanel
            markdown={markdown}
            conversationData={conversationData}
            onDownload={handleDownload}
          />
        )}
      </div>
    </div>
  );
}

export default App;
