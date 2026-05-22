const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = 3001;

// Enable CORS so the frontend can communicate with this backend
app.use(cors());

app.get('/api/search', async (req, res) => {
  const query = req.query.q;
  const apiKey = process.env.SERPAPI_KEY;

  if (!query) {
    return res.status(400).json({ error: "Missing query parameter" });
  }

  if (!apiKey) {
    return res.status(500).json({ error: "Server Configuration Error: Missing API Key in .env file" });
  }

  try {
    const url = `https://serpapi.com/search.json?engine=google&q=${encodeURIComponent(query)}&api_key=${apiKey}`;
    
    // Fetch directly from the backend to bypass CORS and avoid proxy blacklists
    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ error: data.error || 'SerpAPI request failed' });
    }

    res.json(data);
  } catch (error) {
    console.error("Backend Error:", error);
    res.status(500).json({ error: "Internal Server Error while fetching from SerpAPI" });
  }
});

app.listen(PORT, () => {
  console.log(`Backend Proxy Server running at http://localhost:${PORT}`);
});
