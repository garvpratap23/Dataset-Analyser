const dotenv = require('dotenv');
const axios = require('axios');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

async function listModels() {
  console.log('Listing Gemini Models...');
  const URL = `https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`;

  try {
    const response = await axios.get(URL);
    console.log('Available Models:');
    response.data.models.forEach(m => console.log(`- ${m.name}`));
  } catch (error) {
    if (error.response) {
      console.error('API Error:', JSON.stringify(error.response.data, null, 2));
    } else {
      console.error('Error:', error.message);
    }
  }
}

listModels();
