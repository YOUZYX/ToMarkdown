import axios from 'axios';

interface ConversationData {
  title: string;
  messages: Array<{
    role: 'user' | 'assistant';
    content: string;
  }>;
}

export async function fetchChatGPTConversation(shareLink: string): Promise<ConversationData> {
  try {
    // Validate the share link format
    const urlPattern = /^https:\/\/chatgpt\.com\/share\/[a-zA-Z0-9-]+$/;
    if (!urlPattern.test(shareLink)) {
      throw new Error('Invalid ChatGPT share link format. Please use a link like: https://chatgpt.com/share/xxx');
    }

    // Extract the share ID from the URL
    const shareId = shareLink.split('/').pop();
    if (!shareId) {
      throw new Error('Could not extract share ID from the link');
    }

    let html: string;

    // Try to use Netlify function if in production, otherwise use CORS proxy for development
    const isProduction = import.meta.env.PROD;
    
    try {
      if (isProduction) {
        // Use Netlify function to avoid CORS in production
        const response = await axios.get(`/.netlify/functions/fetch-conversation?url=${encodeURIComponent(shareLink)}`);
        html = response.data;
      } else {
        // In development, use a CORS proxy
        // Using AllOrigins as a CORS proxy (free service)
        const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(shareLink)}`;
        const response = await axios.get(proxyUrl, {
          timeout: 30000, // 30 second timeout
        });
        html = response.data;
      }
    } catch (fetchError) {
      // Handle CORS and other errors
      if (axios.isAxiosError(fetchError)) {
        if (fetchError.code === 'ECONNABORTED') {
          throw new Error('Request timeout. The server took too long to respond. Please try again.');
        }
        if (fetchError.code === 'ERR_NETWORK' || fetchError.message.toLowerCase().includes('cors')) {
          throw new Error('Network error. If the issue persists, please deploy the app to Netlify for full functionality.');
        }
        if (fetchError.response?.status === 404) {
          throw new Error('Conversation not found. The share link might be invalid or expired.');
        }
        if (fetchError.response?.status === 403) {
          throw new Error('Access denied. The conversation might be private.');
        }
        if (fetchError.response?.status === 429) {
          throw new Error('Too many requests. Please wait a moment and try again.');
        }
      }
      throw fetchError;
    }

    // Extract the JSON data from the __NEXT_DATA__ script tag
    const nextDataMatch = html.match(/<script id="__NEXT_DATA__" type="application\/json">(.*?)<\/script>/s);
    
    if (!nextDataMatch) {
      throw new Error('Could not find conversation data in the page. The link might be invalid or the page structure has changed.');
    }

    const nextData = JSON.parse(nextDataMatch[1]);
    
    // Navigate through the Next.js data structure to find the conversation
    const serverData = nextData?.props?.pageProps?.serverResponse?.data;
    
    if (!serverData) {
      throw new Error('Could not parse conversation data. The share link might be invalid.');
    }

    const title = serverData.title || 'ChatGPT Conversation';
    const mapping = serverData.linear_conversation || [];

    // Extract messages from the conversation mapping
    const messages: Array<{ role: 'user' | 'assistant'; content: string }> = [];

    for (const item of mapping) {
      const message = item.message;
      
      if (message && message.content && message.content.parts) {
        const role = message.author.role;
        
        if (role === 'user' || role === 'assistant') {
          const content = message.content.parts.join('\n');
          
          if (content.trim()) {
            messages.push({
              role: role as 'user' | 'assistant',
              content: content.trim(),
            });
          }
        }
      }
    }

    if (messages.length === 0) {
      throw new Error('No messages found in the conversation');
    }

    return {
      title,
      messages,
    };
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 404) {
        throw new Error('Conversation not found. The share link might be invalid or expired.');
      } else if (error.response?.status === 403) {
        throw new Error('Access denied. The conversation might be private.');
      } else if (error.code === 'ENOTFOUND' || error.code === 'ERR_NETWORK') {
        throw new Error('Network error. Please check your internet connection.');
      }
    }
    
    if (error instanceof Error) {
      throw error;
    }
    
    throw new Error('An unexpected error occurred while fetching the conversation');
  }
}
