const dotenv = require('dotenv');
const axios = require('axios');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

async function testOpenRouter() {
  try {
    const response = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: 'google/gemini-2.0-flash-001', // Using Gemini 2.0 Flash via OpenRouter
        messages: [{ role: 'user', content: 'Say hello!' }],
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );
    console.log('OpenRouter Response:', JSON.stringify(response.data, null, 2));
  } catch (error) {
    console.error('OpenRouter Error:', error.response ? error.response.data : error.message);
  }
}

testOpenRouter();
