import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

// In-memory store
const testimonials = [];
let idCounter = 1;

// Generate testimonial via Anthropic API
app.post('/api/generate', async (req, res) => {
  const { problem, result, recommend } = req.body;

  if (!problem || !result || !recommend) {
    return res.status(400).json({ error: 'All three answers are required.' });
  }

  const systemPrompt = `You are an expert copywriter specializing in social proof. Take these 3 raw customer answers and transform them into a single, polished testimonial (60-100 words). It must sound authentic and specific — not corporate. Keep the client's voice but improve clarity and flow. Output only the testimonial text, nothing else.`;

  const userPrompt = `Question 1: What problem were you trying to solve before working with us?\nAnswer: ${problem}\n\nQuestion 2: What was the result or outcome you got?\nAnswer: ${result}\n\nQuestion 3: Who would you recommend us to and why?\nAnswer: ${recommend}`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY || '',
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system: systemPrompt,
        messages: [{ role: 'user', content: userPrompt }]
      })
    });

    const data = await response.json();

    if (data.error) {
      return res.status(500).json({ error: data.error.message || 'API error' });
    }

    const testimonialText = data.content?.[0]?.text || '';

    const entry = {
      id: idCounter++,
      problem,
      result,
      recommend,
      testimonial: testimonialText,
      featured: false,
      createdAt: new Date().toISOString()
    };
    testimonials.push(entry);

    res.json(entry);
  } catch (err) {
    console.error('API Error:', err);
    res.status(500).json({ error: 'Failed to generate testimonial. Check API key.' });
  }
});

// Get all testimonials
app.get('/api/testimonials', (req, res) => {
  res.json(testimonials);
});

// Toggle featured
app.patch('/api/testimonials/:id/toggle-featured', (req, res) => {
  const id = parseInt(req.params.id);
  const t = testimonials.find(t => t.id === id);
  if (!t) return res.status(404).json({ error: 'Not found' });
  t.featured = !t.featured;
  res.json(t);
});

// Serve static in production
app.use(express.static(join(__dirname, 'dist')));
app.get('*', (req, res) => {
  res.sendFile(join(__dirname, 'dist', 'index.html'));
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
