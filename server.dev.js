require('dotenv').config();
const express = require('express');

const app = express();
app.use(express.json({ limit: '1mb' }));

app.post('/api/analyze', async (req, res) => {
  try {
    const payload = {
      model: 'claude-sonnet-4-6',
      max_tokens: 4096,
      messages: req.body.messages,
    };

    if (req.body.system) {
      payload.system = req.body.system;
    }

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json(data);
    }

    res.status(200).json(data);
  } catch (err) {
    console.error('Dev server error:', err);
    res.status(500).json({ error: err.message });
  }
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`LaunchLens dev API running on http://localhost:${PORT}`);
});
