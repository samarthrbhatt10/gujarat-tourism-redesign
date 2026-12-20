import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { GUJARAT_PLACES, FULL_MONTH_NAMES } from './src/data/gujaratPlacesDB';
import type { RoutePreferences } from './src/types/tourism';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

const VALID_IDS = new Set(GUJARAT_PLACES.map((p) => p.id));

const PLACES_CATALOG_TEXT = GUJARAT_PLACES.map(
  (p) =>
    `${p.id} | ${p.name} | ${p.region} | (${p.lat.toFixed(2)},${p.lng.toFixed(2)}) | tags:${p.categories.join(',')} | hidden:${p.isHiddenGem} | bestMonths:${p.bestMonths.join(',')}${p.closedMonths ? ` | closedMonths:${p.closedMonths.join(',')}` : ''}`
).join('\n');

const ROUTE_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string', description: 'Short evocative editorial itinerary title.' },
    tagline: { type: 'string', description: 'Concise 1-line summary referencing vibes and pacing.' },
    days: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string', description: 'Short day title e.g. Bhavnagar → Diu.' },
          summary: { type: 'string', description: '1 concise sentence describing the day rhythm.' },
          dayTip: { type: 'string', description: 'Specific practical driving/tide/timing insider tip.' },
          placeIds: {
            type: 'array',
            items: { type: 'string' },
            description: '2 to 3 valid place IDs strictly copied from the provided catalog.',
          },
        },
        required: ['title', 'summary', 'dayTip', 'placeIds'],
      },
    },
  },
  required: ['title', 'tagline', 'days'],
};

function createGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/route', async (req, res) => {
    const prefs = req.body as Partial<RoutePreferences>;
    const startCity = typeof prefs.startCity === 'string' ? prefs.startCity : 'Ahmedabad';
    const destination =
      typeof prefs.destination === 'string' ? prefs.destination : 'Diu (Coastal Loop)';
    const durationDays = Math.max(2, Math.min(10, Number(prefs.durationDays) || 5));
    const travelMonth = Math.max(1, Math.min(12, Number(prefs.travelMonth) || 11));
    const vibes = Array.isArray(prefs.vibes) ? prefs.vibes.slice(0, 7).map(String) : [];
    const includeHiddenGems = Boolean(prefs.includeHiddenGems);

    const ai = createGeminiClient();
    if (!ai) {
      res.json({ source: 'curated', reason: 'no_api_key' });
      return;
    }

    const monthName = FULL_MONTH_NAMES[travelMonth - 1];
    const prompt = [
      `Plan a geographically logical ${durationDays}-day Gujarat road trip.`,
      `Start city: ${startCity}. Destination / Loop: ${destination}.`,
      `Travel month: ${monthName} (month #${travelMonth}).`,
      `Vibes: ${vibes.length > 0 ? vibes.join(', ') : 'Balanced scenic & heritage'}.`,
      `Include hidden/offbeat gems: ${includeHiddenGems ? 'YES — prioritize hidden gems along the corridor.' : 'Prefer major landmark stops with optional quiet detours.'}`,
      `Rules:`,
      `- ONLY use exact place IDs from the catalog below. Never invent IDs.`,
      `- Output EXACTLY ${durationDays} days, with 2 to 3 stops per day ordered geographically (no zigzagging across the state).`,
      `- Do NOT schedule closed-month attractions (e.g. sasan-gir core is closed Jun 16 - Oct 15; suggest Saputara/Polo Forest or coastal forts during monsoon).`,
      `- Keep tips specific: tides, dawn hours, permits, road notes, local dishes. Zero fluff.`,
      ``,
      `CATALOG (id | name | region | coords | tags | hidden | bestMonths):`,
      PLACES_CATALOG_TEXT,
    ].join('\n');

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: prompt,
        system_instruction:
          'You are an expert Gujarat road-trip cartographer and editorial travel writer. Always return strictly valid JSON matching the requested schema using only catalog place IDs.',
        generation_config: { thinking_level: 'low' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: ROUTE_RESPONSE_SCHEMA,
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.json({ source: 'curated', reason: 'empty_output' });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        title?: string;
        tagline?: string;
        days?: { title: string; summary: string; dayTip: string; placeIds: string[] }[];
      };

      const cleanedDays = (parsed.days ?? [])
        .map((d) => ({
          title: String(d.title || 'Gujarat Corridor').trim(),
          summary: String(d.summary || '').trim(),
          dayTip: String(d.dayTip || '').trim(),
          placeIds: Array.isArray(d.placeIds)
            ? d.placeIds.filter((id) => typeof id === 'string' && VALID_IDS.has(id))
            : [],
        }))
        .filter((d) => d.placeIds.length > 0);

      if (cleanedDays.length === 0) {
        res.json({ source: 'curated', reason: 'no_valid_ids' });
        return;
      }

      res.json({
        source: 'ai',
        title: parsed.title,
        tagline: parsed.tagline,
        days: cleanedDays,
      });
    } catch (err) {
      console.error('Gemini route generation fallback:', err instanceof Error ? err.message : err);
      res.json({ source: 'curated', reason: 'generation_error' });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((req, res, next) => {
      if (req.path.startsWith('/api')) {
        next();
        return;
      }
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output missing. Run npm run build.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Gujarat Tourism server listening on http://localhost:${PORT}`);
  });
}

startServer();
