const axios = require('axios');

exports.handler = async (event, context) => {
  // Enable CORS
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  };

  // Handle preflight requests
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers,
      body: '',
    };
  }

  try {
    const { url } = event.queryStringParameters || {};

    if (!url) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'URL parameter is required' }),
      };
    }

    // Validate the URL
    const urlPattern = /^https:\/\/chatgpt\.com\/share\/[a-zA-Z0-9-]+$/;
    if (!urlPattern.test(url)) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'Invalid ChatGPT share link format' }),
      };
    }

    // Fetch the conversation page
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      timeout: 30000, // 30 second timeout
    });

    console.log('Successfully fetched conversation page, length:', response.data.length);

    return {
      statusCode: 200,
      headers: {
        ...headers,
        'Content-Type': 'text/html',
      },
      body: response.data,
    };
  } catch (error) {
    console.error('Error fetching conversation:', error.message);

    let statusCode = 500;
    let errorMessage = 'Failed to fetch conversation';

    if (error.response) {
      statusCode = error.response.status;
      
      if (statusCode === 404) {
        errorMessage = 'Conversation not found';
      } else if (statusCode === 403) {
        errorMessage = 'Access denied';
      }
    } else if (error.code === 'ECONNABORTED') {
      errorMessage = 'Request timeout';
    }

    return {
      statusCode,
      headers,
      body: JSON.stringify({ error: errorMessage }),
    };
  }
};
