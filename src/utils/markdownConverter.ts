interface ConversationData {
  title: string;
  messages: Array<{
    role: 'user' | 'assistant';
    content: string;
  }>;
}

export function convertToMarkdown(data: ConversationData): string {
  const { title, messages } = data;
  
  let markdown = `# ${title}\n\n`;
  markdown += `*Exported from ChatGPT on ${new Date().toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  })}*\n\n`;
  markdown += `---\n\n`;

  for (const message of messages) {
    const roleLabel = message.role === 'user' ? '**User**' : '**Assistant**';
    markdown += `### ${roleLabel}\n\n`;
    markdown += `${message.content}\n\n`;
    markdown += `---\n\n`;
  }

  return markdown.trim();
}

export function formatMarkdownPreview(markdown: string): string {
  // Convert markdown to HTML-like format for preview
  return markdown
    .replace(/^# (.+)$/gm, '<h1>$1</h1>')
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/^---$/gm, '<hr>')
    .replace(/\n/g, '<br>');
}
