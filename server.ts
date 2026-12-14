import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const ALLOWED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/gif',
]);

let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();

  app.use(express.json({ limit: '20mb' }));

  app.post('/api/edit-image', async (req, res) => {
    try {
      const { base64Image, mimeType, prompt } = req.body ?? {};

      if (typeof base64Image !== 'string' || base64Image.trim().length === 0) {
        return res.status(400).json({ error: 'Invalid or missing image data.' });
      }
      if (typeof mimeType !== 'string' || !ALLOWED_MIME_TYPES.has(mimeType.toLowerCase())) {
        return res.status(400).json({ error: 'Unsupported or missing image MIME type.' });
      }
      if (typeof prompt !== 'string' || prompt.trim().length === 0 || prompt.length > 4000) {
        return res.status(400).json({ error: 'Invalid or missing prompt.' });
      }

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            {
              inlineData: {
                data: base64Image,
                mimeType,
              },
            },
            {
              text: prompt,
            },
          ],
        },
      });

      for (const part of response.candidates?.[0]?.content?.parts ?? []) {
        if (part.thought) continue;
        if (part.inlineData?.data) {
          const outMimeType = part.inlineData.mimeType || 'image/png';
          return res.json({
            imageUrl: `data:${outMimeType};base64,${part.inlineData.data}`,
          });
        }
      }

      return res.json({ imageUrl: null });
    } catch (error) {
      console.error('Error editing image on server:', error);
      const message =
        error instanceof Error && error.message.includes('GEMINI_API_KEY')
          ? 'The server AI service is not configured yet. Please check Settings > Secrets.'
          : 'An error occurred while processing the image. Please try again.';
      return res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
