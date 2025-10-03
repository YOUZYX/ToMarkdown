import React from 'react';

interface ConversionFormProps {
  shareLink: string;
  setShareLink: (link: string) => void;
  onConvert: () => void;
  loading: boolean;
}

const ConversionForm: React.FC<ConversionFormProps> = ({
  shareLink,
  setShareLink,
  onConvert,
  loading,
}) => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConvert();
  };

  return (
    <form className="conversion-form" onSubmit={handleSubmit}>
      <div className="input-group">
        <input
          type="text"
          className="input-field"
          placeholder="https://chatgpt.com/share/xxx"
          value={shareLink}
          onChange={(e) => setShareLink(e.target.value)}
          disabled={loading}
        />
        <button
          type="submit"
          className="convert-button"
          disabled={loading || !shareLink.trim()}
        >
          {loading ? (
            <>
              <svg className="spinner" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
              </svg>
              Converting...
            </>
          ) : (
            <>
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="16 18 22 12 16 6"></polyline>
                <polyline points="8 6 2 12 8 18"></polyline>
              </svg>
              Convert to Markdown
            </>
          )}
        </button>
      </div>
      <p className="hint-text">
        Paste a ChatGPT shared conversation link (e.g., https://chatgpt.com/share/68d86bac-eff0-8001-91de-98ce01b7e94f)
      </p>
    </form>
  );
};

export default ConversionForm;
