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
      // Try alternative pattern
      const altMatch = html.match(/<script[^>]*id="__NEXT_DATA__"[^>]*>(.*?)<\/script>/s);
      if (!altMatch) {
        throw new Error('Could not find conversation data in the page. The link might be invalid or the page structure has changed.');
      }
      throw new Error('Could not find conversation data in the page. The link might be invalid or the page structure has changed.');
    }

    let nextData;
    try {
      nextData = JSON.parse(nextDataMatch[1]);
    } catch (parseError) {
      throw new Error('Failed to parse conversation data. The page structure might have changed.');
    }
    
    // Try multiple possible data paths (ChatGPT's structure varies)
    let serverData = nextData?.props?.pageProps?.serverResponse?.data;
    
    // Alternative path
    if (!serverData) {
      serverData = nextData?.props?.pageProps?.sharedConversationData;
    }
    
    // Another alternative
    if (!serverData) {
      serverData = nextData?.props?.pageProps?.data;
    }
    
    if (!serverData) {
      throw new Error('Could not locate conversation data. The share link might be invalid or ChatGPT updated their page structure.');
    }

    const title = serverData.title || 'ChatGPT Conversation';
    
    // Try different message structure paths
    let messagesList = serverData.linear_conversation || 
                      serverData.mapping || 
                      serverData.messages ||
                      [];

    // Extract messages from the conversation mapping
    const messages: Array<{ role: 'user' | 'assistant'; content: string }> = [];

    // Handle linear_conversation format
    if (Array.isArray(messagesList)) {
      for (const item of messagesList) {
        const message = item.message || item;
        
        if (message && message.content) {
          const role = message.author?.role || message.role;
          
          if (role === 'user' || role === 'assistant') {
            let content = '';
            
            // Handle different content formats
            if (message.content.parts && Array.isArray(message.content.parts)) {
              content = message.content.parts.join('\n');
            } else if (typeof message.content === 'string') {
              content = message.content;
            } else if (message.content.content_type === 'text' && message.content.text) {
              content = message.content.text;
            }
            
            if (content.trim()) {
              messages.push({
                role: role as 'user' | 'assistant',
                content: content.trim(),
              });
            }
          }
        }
      }
    } else if (typeof messagesList === 'object') {
      // Handle mapping object format
      for (const key in messagesList) {
        const item = messagesList[key];
        const message = item.message;
        
        if (message && message.content) {
          const role = message.author?.role;
          
          if (role === 'user' || role === 'assistant') {
            let content = '';
            
            if (message.content.parts && Array.isArray(message.content.parts)) {
              content = message.content.parts.join('\n');
            } else if (typeof message.content === 'string') {
              content = message.content;
            }
            
            if (content.trim()) {
              messages.push({
                role: role as 'user' | 'assistant',
                content: content.trim(),
              });
            }
          }
        }
      }
    }

    if (messages.length === 0) {
      throw new Error('No messages found in the conversation. The conversation might be empty or the format is not supported.');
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
