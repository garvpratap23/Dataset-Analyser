const dotenv = require('dotenv');
const axios = require('axios');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

async function testPerplexity() {
  console.log('Testing Perplexity API with sonar-small-chat...');

  try {
    const response = await axios.post('https://api.perplexity.ai/chat/completions', {
      model: 'sonar',
      messages: [
        { role: 'user', content: 'hi' }
      ]
    }, {
      headers: {
        'Authorization': `Bearer ${process.env.PERPLEXITY_API_KEY.trim()}`,
        'Content-Type': 'application/json'
      }
    });

    console.log('Success!');
    console.log(response.data.choices[0].message.content);
  } catch (error) {
    console.error('Error Status:', error.response?.status);
    console.error('Error Data:', error.response?.data);
  }
}

testPerplexity();
