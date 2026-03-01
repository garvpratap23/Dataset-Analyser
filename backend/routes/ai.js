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

    // Format contents for Gemini (user and model roles)
    // We prepended the system prompt to the first user message or as a standalone if needed.
    // Standard approach for Gemini 1.5:
    const contents = [];

    // Add history
    if (history && history.length > 0) {
      history.forEach(msg => {
        contents.push({
          role: msg.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: msg.content }]
        });
      });
    }

    // Add current message with system context if it's the first message or just always for grounding
    const currentMessageText = contents.length === 0
      ? `${systemPrompt}\n\nUser Question: ${message}`
      : message;

    contents.push({
      role: 'user',
      parts: [{ text: currentMessageText }]
    });

    const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`;

    const response = await axios.post(GEMINI_URL, {
      contents: contents,
      generationConfig: {
        temperature: 0.2,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 1024,
      }
    });

    if (!response.data.candidates || !response.data.candidates[0].content) {
      throw new Error('Invalid response from Gemini API');
    }

    const answer = response.data.candidates[0].content.parts[0].text;

    res.json({
      answer: answer
    });

  } catch (error) {
    const errorDetails = error.response?.data?.error;
    console.error('Gemini API Error:', errorDetails || error.message);

    let userFriendlyError = error.message;
    if (error.response?.status === 429) {
      userFriendlyError = 'AI Quota Exhausted. Please wait a minute before retrying.';
    }

    res.status(error.response?.status || 500).json({
      message: 'Failed to get response from AI',
      error: userFriendlyError
    });
  }
});

module.exports = router;
