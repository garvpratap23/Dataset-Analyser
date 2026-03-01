const express = require('express');
const router = express.Router();
const axios = require('axios');

router.post('/chat', async (req, res) => {
  try {
    const { message, context, history } = req.body;

    if (!message) {
      return res.status(400).json({ message: 'Message is required' });
    }

    // Build the system prompt with dataset context
    let systemPrompt = "You are 'DataInsight AI', a helpful data assistant. Your goal is to help users understand, analyze, and gain insights from their uploaded datasets.";

    if (context) {
      systemPrompt += `\n\nCURRENT DATASET CONTEXT:
- Name: ${context.datasetName || 'Unnamed Dataset'}
- Rows: ${context.rowCount || 'Unknown'}
- Columns: ${context.columnCount || 'Unknown'}
- Headers: ${context.headers ? context.headers.join(', ') : 'Unknown'}
- Status: ${context.status || 'Uploaded'}
`;

      if (context.cleaningSummary) {
        systemPrompt += `- Cleaning Summary: ${JSON.stringify(context.cleaningSummary)}\n`;
      }
    }

    systemPrompt += "\nRespond in a professional yet friendly manner. Use markdown for formatting tables or highlights when necessary. Keep answers concise but insightful.";

    // Build messages for OpenRouter
    const messages = [
      { role: 'system', content: systemPrompt }
    ];

    // Add history
    if (history && history.length > 0) {
      history.forEach(msg => {
        messages.push({
          role: msg.role === 'assistant' ? 'assistant' : 'user',
          content: msg.content
        });
      });
    }

    // Add current user message
    messages.push({
      role: 'user',
      content: message
    });

    const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';

    const response = await axios.post(
      OPENROUTER_URL,
      {
        model: 'google/gemini-2.0-flash-001',
        messages: messages,
        temperature: 0.2,
        max_tokens: 1024,
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://datainsight.ai', // Optional but recommended by OpenRouter
          'X-Title': 'DataInsight AI',
        },
      }
    );

    if (!response.data.choices || !response.data.choices[0].message) {
      throw new Error('Invalid response from OpenRouter API');
    }

    const answer = response.data.choices[0].message.content;

    res.json({
      answer: answer
    });

  } catch (error) {
    const errorDetails = error.response?.data?.error;
    console.error('OpenRouter API Error:', errorDetails || error.message);

    let userFriendlyError = error.message;
    if (error.response?.status === 429) {
      userFriendlyError = 'AI Quota Exhausted on OpenRouter. Please try again in a moment.';
    }

    res.status(error.response?.status || 500).json({
      message: 'Failed to obtain AI response',
      error: userFriendlyError
    });
  }
});

module.exports = router;
