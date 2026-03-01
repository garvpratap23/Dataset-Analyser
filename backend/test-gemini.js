const dotenv = require('dotenv');
const axios = require('axios');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

async function testGemini() {
  console.log('Testing Gemini API...');
  const URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`;

  try {
    const response = await axios.post(URL, {
      contents: [{ role: 'user', parts: [{ text: 'hi' }] }]
    });
    console.log('Success! AI Response:', response.data.candidates[0].content.parts[0].text);
  } catch (error) {
    console.error('Error Status:', error.response?.status);
    console.error('Error Data:', JSON.stringify(error.response?.data, null, 2));
  }
}

testGemini();
