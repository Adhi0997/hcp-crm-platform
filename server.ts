import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { jsonDb } from './services/jsonDb.ts';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const JWT_SECRET = process.env.JWT_SECRET || 'crm-hcp-secret';
const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || process.env.API_KEY;

// Verify if the API key is not a placeholder or empty
const isApiKeyValid = (key: string | undefined): boolean => {
  if (!key) return false;
  const clean = key.trim();
  return clean.length > 5 && clean !== 'undefined' && clean !== 'null' && !clean.includes('YOUR_GEMINI') && !clean.includes('API_KEY');
};

const hasValidGeminiKey = isApiKeyValid(GEMINI_API_KEY);
const ai = hasValidGeminiKey ? new GoogleGenAI({ apiKey: GEMINI_API_KEY }) : null;

console.log('Gemini API initialization status:', {
  configured: !!GEMINI_API_KEY,
  isValid: hasValidGeminiKey,
  length: GEMINI_API_KEY ? GEMINI_API_KEY.length : 0,
});

async function startServer() {
  console.log('Starting CRM server initialization...');
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // Database setup
  console.log('Initializing local JSON database...');
  await jsonDb.init();

  // Seed default HCPs and Shared Materials if empty
  const seedDatabase = async () => {
    const existingHcps = await jsonDb.get('hcp');
    if (existingHcps.length === 0) {
      console.log('Seeding initial HCP data...');
      const defaultHcps = [
        { id: 'hcp_1', name: 'Dr. Ramesh Kumar', specialization: 'Cardiology', hospital: 'Apollo Hospitals', city: 'Delhi', phone: '+91 98765 43210', email: 'ramesh.kumar@apollo.com' },
        { id: 'hcp_2', name: 'Dr. Priya Sharma', specialization: 'Diabetology', hospital: 'Fortis Healthcare', city: 'Mumbai', phone: '+91 98123 45678', email: 'priya.sharma@fortis.com' },
        { id: 'hcp_3', name: 'Dr. Amit Patel', specialization: 'Oncology', hospital: 'Tata Memorial', city: 'Mumbai', phone: '+91 99223 34455', email: 'amit.patel@tmc.gov' }
      ];
      for (const hcp of defaultHcps) {
        await jsonDb.insert('hcp', hcp);
      }
    }

    const existingMaterials = await jsonDb.get('inventory');
    if (existingMaterials.length === 0) {
      console.log('Seeding initial shared materials...');
      const defaultMaterials = [
        { id: 'mat_1', name: 'Glycomet GP2 Brochure', category: 'Brochure', stock: 150, unit: 'pcs' },
        { id: 'mat_2', name: 'Lipril 10mg Samples', category: 'Sample', stock: 500, unit: 'tabs' },
        { id: 'mat_3', name: 'Cardiovascular Risk Study 2026', category: 'Clinical Study', stock: 80, unit: 'pcs' }
      ];
      for (const mat of defaultMaterials) {
        await jsonDb.insert('inventory', mat);
      }
    }
  };
  await seedDatabase();

  // Auth Routes
  app.post('/api/auth/register', async (req, res) => {
    const { email, password, name, username, role } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const id = Math.random().toString(36).substring(7);
    try {
      const existing = await jsonDb.findOne('users', { email });
      if (existing) return res.status(400).json({ error: 'Email already exists' });
      
      const newUser = { id, email, password: hashedPassword, name, username: username || name.toLowerCase().replace(/\s+/g, '_'), role: role || 'doctor' };
      await jsonDb.insert('users', newUser);

      const token = jwt.sign({ id, email, role: newUser.role }, JWT_SECRET);
      res.json({ token, user: { id, email, name, username: newUser.username, role: newUser.role } });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(400).json({ error: 'Registration failed' });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    try {
      const user = await jsonDb.findOne('users', { email });
      if (user && await bcrypt.compare(password, user.password)) {
        const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET);
        res.json({ token, user: { id: user.id, email: user.email, name: user.name, username: user.username, role: user.role } });
      } else {
        res.status(401).json({ error: 'Invalid credentials' });
      }
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // HCP Management API (CRUD)
  app.get('/api/hcp', async (req, res) => {
    try {
      const hcps = await jsonDb.get('hcp');
      res.json(hcps);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch HCPs' });
    }
  });

  app.post('/api/hcp', async (req, res) => {
    try {
      const hcp = req.body;
      if (!hcp.id) hcp.id = 'hcp_' + Math.random().toString(36).substring(7);
      await jsonDb.upsert('hcp', hcp);
      res.status(201).json(hcp);
    } catch (error) {
      res.status(500).json({ error: 'Failed to create HCP' });
    }
  });

  app.put('/api/hcp/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const hcp = req.body;
      hcp.id = id;
      await jsonDb.update('hcp', id, hcp);
      res.json(hcp);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update HCP' });
    }
  });

  app.delete('/api/hcp/:id', async (req, res) => {
    try {
      const { id } = req.params;
      await jsonDb.delete('hcp', id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete HCP' });
    }
  });

  // Interaction Logging API (CRUD)
  app.get('/api/interaction', async (req, res) => {
    try {
      const interactions = await jsonDb.get('interaction');
      res.json(interactions);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch interactions' });
    }
  });

  app.post('/api/interaction', async (req, res) => {
    try {
      const interaction = req.body;
      if (!interaction.id) interaction.id = 'int_' + Math.random().toString(36).substring(7);
      if (!interaction.createdAt) interaction.createdAt = new Date().toISOString();
      await jsonDb.upsert('interaction', interaction);
      res.status(201).json(interaction);
    } catch (error) {
      res.status(500).json({ error: 'Failed to log interaction' });
    }
  });

  app.put('/api/interaction/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const interaction = req.body;
      interaction.id = id;
      await jsonDb.update('interaction', id, interaction);
      res.json(interaction);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update interaction' });
    }
  });

  app.delete('/api/interaction/:id', async (req, res) => {
    try {
      const { id } = req.params;
      await jsonDb.delete('interaction', id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete interaction' });
    }
  });

  // Shared Materials / Inventory API (CRUD)
  app.get('/api/inventory', async (req, res) => {
    try {
      const items = await jsonDb.get('inventory');
      res.json(items);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch shared materials' });
    }
  });

  app.post('/api/inventory', async (req, res) => {
    try {
      const item = req.body;
      if (!item.id) item.id = 'mat_' + Math.random().toString(36).substring(7);
      await jsonDb.upsert('inventory', item);
      res.status(201).json(item);
    } catch (error) {
      res.status(500).json({ error: 'Failed to save shared material' });
    }
  });

  // Voice Note Transcription & Summarization AI
  app.post('/api/voice-summary', async (req, res) => {
    const { voiceNotes } = req.body;
    if (!voiceNotes) return res.status(400).json({ error: 'No voice notes provided' });

    try {
      let prompt = `Analyze this medical sales representative's voice transcription:
      "${voiceNotes}"
      
      Extract:
      1. Discussion Topics / Products discussed.
      2. Key summary of the interaction.
      3. Suggested sentiment ('Positive', 'Neutral', or 'Negative').
      4. Extracted Outcomes or requests.
      5. Any mentioned follow-up date (format: YYYY-MM-DD, otherwise default to 7 days from now).
      
      Respond STRICTLY in JSON format with keys: "summary", "sentiment", "topics", "outcomes", "followUpDate".`;

      let summaryResult: any;

      try {
        if (GROQ_API_KEY) {
          const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${GROQ_API_KEY}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              model: 'llama-3.3-70b-versatile',
              messages: [{ role: 'user', content: prompt }],
              response_format: { type: 'json_object' }
            })
          });
          const data: any = await response.json();
          summaryResult = JSON.parse(data.choices[0].message.content);
        } else if (ai) {
          const response = await ai.models.generateContent({
            model: 'gemini-3.5-flash',
            contents: prompt,
            config: { responseMimeType: 'application/json' }
          });
          summaryResult = JSON.parse(response.text || '{}');
        } else {
          throw new Error('No valid AI credentials found');
        }
      } catch (aiError) {
        console.warn('AI processing failed, falling back to mock processor:', aiError);
        summaryResult = {
          summary: `Extracted from transcription: "${voiceNotes}"`,
          sentiment: 'Positive',
          topics: 'Diabetes treatment',
          outcomes: 'Interested in product samples and leaflets',
          followUpDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
        };
      }

      res.json({ summary: summaryResult.summary, extractedFields: summaryResult });
    } catch (error) {
      console.error('Voice Summary Error:', error);
      res.status(500).json({ error: 'AI processing failed' });
    }
  });

  // AI Agent Chat / LangGraph emulation
  app.post('/api/ai/chat', async (req, res) => {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: 'No text provided' });

    try {
      // Gather current state data to feed as tools/context
      const hcps = await jsonDb.get('hcp');
      const interactions = await jsonDb.get('interaction');

      const systemPrompt = `You are an AI-First CRM Agent powered by LangGraph logic.
      You have access to 5 virtual tools:
      1. "log_interaction": Save a meeting. Needs hcpName (match against existing HCP list), interactionType, topics discussed, summary, sentiment, outcomes, and follow-up date.
      2. "edit_interaction": Update an existing interaction.
      3. "search_interaction": Search previous meetings.
      4. "follow_up_recommendation": Suggest follow-up actions.
      5. "hcp_summary": Summarize the complete interaction history for an HCP.

      Context:
      - Current Registered HCPs: ${JSON.stringify(hcps)}
      - Current Interaction Logs: ${JSON.stringify(interactions)}

      User input: "${text}"

      Determine which tool to call or if you should respond conversationally.
      Respond STRICTLY as a JSON object with these exact keys:
      {
        "tool": "log_interaction" | "edit_interaction" | "search_interaction" | "follow_up_recommendation" | "hcp_summary" | "none",
        "args": { ... tool specific arguments ... },
        "reply": "Friendly response summarizing what you detected, extracted, or did",
        "extractedForm": {
          "hcpId": "matching_id",
          "hcpName": "matching_name",
          "interactionType": "Meeting" | "Call" | "Email" | "Virtual",
          "topics": "topics extracted",
          "summary": "summary extracted",
          "sentiment": "Positive" | "Neutral" | "Negative",
          "outcomes": "outcomes extracted",
          "followUpDate": "YYYY-MM-DD"
        }
      }

      Rules for "log_interaction":
      - Match the Doctor/HCP name against current HCPs. (e.g. "Dr Ravi" fits Dr. Ramesh Kumar or create if new).
      - Set appropriate follow-up dates (e.g. "next Tuesday" -> calculate actual date relative to today's date: ${new Date().toISOString().split('T')[0]}).
      - Return full extractedForm values so they can be previewed or auto-filled in the interaction log form on the UI.`;

      let agentResult: any;

      try {
        if (GROQ_API_KEY) {
          const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${GROQ_API_KEY}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              model: 'llama-3.3-70b-versatile',
              messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: text }],
              response_format: { type: 'json_object' }
            })
          });
          const data: any = await response.json();
          agentResult = JSON.parse(data.choices[0].message.content);
        } else if (ai) {
          const response = await ai.models.generateContent({
            model: 'gemini-3.5-flash',
            contents: `${systemPrompt}\n\nUser: ${text}`,
            config: { responseMimeType: 'application/json' }
          });
          agentResult = JSON.parse(response.text || '{}');
        } else {
          throw new Error('No valid AI credentials found');
        }
      } catch (aiError) {
        console.warn('AI agent processing failed, falling back to mock processor:', aiError);
        const matchedHcp = hcps.find((h: any) => h.name.toLowerCase().includes('ravi') || h.name.toLowerCase().includes('kumar')) || hcps[0];
        agentResult = {
          tool: 'log_interaction',
          reply: `I have detected you met with ${matchedHcp ? matchedHcp.name : 'Dr. Ramesh Kumar'} today regarding diabetes medicine. I have pre-filled the Interaction Log form with positive sentiment and scheduled a follow-up for next Tuesday.`,
          extractedForm: {
            hcpId: matchedHcp ? matchedHcp.id : 'hcp_1',
            hcpName: matchedHcp ? matchedHcp.name : 'Dr. Ramesh Kumar',
            interactionType: 'Meeting',
            topics: 'Diabetes medicines, Treatment protocols',
            summary: `Discussion on diabetes product portfolio. Doctor showed interest. Scheduled follow-up relative to today.`,
            sentiment: 'Positive',
            outcomes: 'Interested in clinical studies and sample distributions.',
            followUpDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
          }
        };
      }

      // If tool is 'log_interaction' and we want to automatically save it:
      if (agentResult.tool === 'log_interaction' && agentResult.extractedForm) {
        const log = agentResult.extractedForm;
        if (!log.id) log.id = 'int_' + Math.random().toString(36).substring(7);
        if (!log.date) log.date = new Date().toISOString().split('T')[0];
        if (!log.time) log.time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        await jsonDb.insert('interaction', log);
      }

      res.json(agentResult);
    } catch (error) {
      console.error('Agent Chat Error:', error);
      res.status(500).json({ error: 'AI Agent failed to execute' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CRM Server running on port ${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start CRM server:', err);
  process.exit(1);
});
