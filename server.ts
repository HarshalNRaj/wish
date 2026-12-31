import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, 'data');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const FRIENDS_FILE = path.join(DATA_DIR, 'friends.json');
const STATE_FILE = path.join(DATA_DIR, 'capsule-state.json');

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Target unlock moment: midnight stepping into 2027 (server local time)
const UNLOCK_AT_ISO = process.env.UNLOCK_AT_ISO || new Date(2027, 0, 1, 0, 0, 0, 0).toISOString();

const ALLOWED_IMAGE_MIME: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

const MAX_UPLOAD_BYTES = 8 * 1024 * 1024; // 8 MB

interface LetterParagraph {
  text: string;
  bold?: boolean;
  highlight?: boolean;
  signature?: boolean;
  lines?: string[];
}

interface FriendRecord {
  id: string;
  name: string;
  from: string;
  relationship: string;
  starLabel: string;
  constellationOrder: number;
  position: { x: number; y: number };
  isFeatured?: boolean;
  isPlaceholder?: boolean;
  theme: 'academic' | 'classic';
  photoUrl: string | null;
  photoCaption: string;
  envelopeTitle: string;
  headline: string;
  subtitle: string;
  finalQuote: string;
  rollNote?: string;
  letter: LetterParagraph[];
}

interface CapsuleState {
  isPreviewUnlocked: boolean;
}

const DEFAULT_FRIENDS: FriendRecord[] = [
  {
    id: 'friend-1',
    name: 'Friend Star I',
    from: 'Harshal N Raj',
    relationship: 'College friend slot',
    starLabel: 'Star I',
    constellationOrder: 1,
    position: { x: 20, y: 58 },
    isFeatured: false,
    isPlaceholder: true,
    theme: 'classic',
    photoUrl: null,
    photoCaption: 'Existing friend profile slot',
    envelopeTitle: 'A midnight letter waiting to be connected',
    headline: 'Companion star in the constellation',
    subtitle: 'Ready to connect your first existing friend profile and photograph.',
    finalQuote: 'Good friendships turn ordinary college days into stories worth revisiting.',
    letter: [
      {
        text: 'This star holds a space for one of the three existing friend profiles from your original capsule.',
      },
      {
        text: 'You can edit this slot with their name, relationship, envelope title, letter, and photograph without affecting Dimpu or any other friend.',
      },
    ],
  },
  {
    id: 'friend-2',
    name: 'Friend Star II',
    from: 'Harshal N Raj',
    relationship: 'College friend slot',
    starLabel: 'Star II',
    constellationOrder: 2,
    position: { x: 39, y: 31 },
    isFeatured: false,
    isPlaceholder: true,
    theme: 'classic',
    photoUrl: null,
    photoCaption: 'Existing friend profile slot',
    envelopeTitle: 'A midnight letter waiting to be connected',
    headline: 'Companion star in the constellation',
    subtitle: 'Ready to connect your second existing friend profile and photograph.',
    finalQuote: 'Here is to the quiet laughs and late-night conversations that stayed with us.',
    letter: [
      {
        text: 'This star holds a space for your second existing friend profile from your original capsule.',
      },
      {
        text: 'Use the edit button on this profile to paste their letter and attach their photo whenever you are ready.',
      },
    ],
  },
  {
    id: 'friend-3',
    name: 'Friend Star III',
    from: 'Harshal N Raj',
    relationship: 'College friend slot',
    starLabel: 'Star III',
    constellationOrder: 3,
    position: { x: 61, y: 63 },
    isFeatured: false,
    isPlaceholder: true,
    theme: 'classic',
    photoUrl: null,
    photoCaption: 'Existing friend profile slot',
    envelopeTitle: 'A midnight letter waiting to be connected',
    headline: 'Companion star in the constellation',
    subtitle: 'Ready to connect your third existing friend profile and photograph.',
    finalQuote: 'Every year changes the schedule, but the best friendships stay on the map.',
    letter: [
      {
        text: 'This star holds a space for your third existing friend profile from your original capsule.',
      },
      {
        text: 'All four stars live in the same data structure and stay safely gated behind the midnight unlock.',
      },
    ],
  },
  {
    id: 'dimpu',
    name: 'Dimpu',
    from: 'Harshal N Raj',
    relationship: 'Classmate & study partner',
    starLabel: 'Dimpu',
    constellationOrder: 4,
    position: { x: 78, y: 30 },
    isFeatured: true,
    isPlaceholder: false,
    theme: 'academic',
    photoUrl: '/assets/aistudio/IMG_20261231_201300_74c5eb89.jpg',
    photoCaption: 'Dimpu',
    envelopeTitle: 'A quick note before 2027',
    headline: 'A fresh start and big goals ahead',
    subtitle: 'The class topper',
    finalQuote:
      'Stay calm, stay patient, and keep putting in consistent effort—good things follow steady work.',
    letter: [
      { text: 'Hey Dimpu!', bold: true },
      {
        text: 'Here is a quick New Year note for a solid study partner from class and my adjacent roll number.',
      },
      {
        text: 'From preparing before exams to discussing topics, figuring out difficult concepts, and sorting out last-minute doubts, it has been great having someone to study with. No doubt, you are the topper of the group—just keep that same consistency going.',
      },
      {
        text: 'If I ever scolded you or got angry while studying or during exam prep, I genuinely apologize for that. It was never meant in a bad way—just the moment and stress talking.',
      },
      {
        text: 'One honest thing going into this year: try not to get tensed unnecessarily. Most problems look much bigger in the moment than they actually are. Take things one step at a time, stay calm, and learn to be patient with yourself and the process.',
      },
      {
        text: 'Trust your preparation and keep a positive mindset—everything falls into place when you stay consistent.',
      },
      {
        text: 'Let us get placed this year itself!',
        highlight: true,
      },
      {
        text: 'Wishing you clear exams, strong marks, steady confidence, and a productive year ahead.',
      },
      {
        text: 'God bless you and your family with good health, peace, and happiness.',
      },
      { text: 'Happy New Year 2027, Dimpu! 😊', bold: true },
      { text: 'From,', bold: true, signature: true, lines: ['From,', 'Harshal N Raj'] },
    ],
  },
];

function ensureStorageDirs(): void {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  if (!fs.existsSync(FRIENDS_FILE)) {
    fs.writeFileSync(FRIENDS_FILE, JSON.stringify(DEFAULT_FRIENDS, null, 2), 'utf-8');
  }
  if (!fs.existsSync(STATE_FILE)) {
    fs.writeFileSync(STATE_FILE, JSON.stringify({ isPreviewUnlocked: false }, null, 2), 'utf-8');
  }
}

function readFriends(): FriendRecord[] {
  ensureStorageDirs();
  try {
    const raw = fs.readFileSync(FRIENDS_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // Fall back to defaults cleanly if corrupted
  }
  return DEFAULT_FRIENDS;
}

function writeFriends(friends: FriendRecord[]): void {
  ensureStorageDirs();
  fs.writeFileSync(FRIENDS_FILE, JSON.stringify(friends, null, 2), 'utf-8');
}

function readState(): CapsuleState {
  ensureStorageDirs();
  try {
    const raw = fs.readFileSync(STATE_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<CapsuleState>;
    return { isPreviewUnlocked: Boolean(parsed.isPreviewUnlocked) };
  } catch {
    return { isPreviewUnlocked: false };
  }
}

function writeState(state: CapsuleState): void {
  ensureStorageDirs();
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), 'utf-8');
}

function getUnlockStatus() {
  const now = new Date();
  const unlockDate = new Date(UNLOCK_AT_ISO);
  const isMidnightReached = now.getTime() >= unlockDate.getTime();
  const { isPreviewUnlocked } = readState();
  const isUnlocked = isMidnightReached || isPreviewUnlocked;
  return {
    isUnlocked,
    isMidnightReached,
    isPreviewUnlocked,
    serverTime: now.toISOString(),
    unlockAt: unlockDate.toISOString(),
  };
}

function safeRemoveUpload(photoUrl: string | null): void {
  if (!photoUrl || !photoUrl.startsWith('/api/uploads/')) return;
  const filename = path.basename(photoUrl);
  if (!/^[a-zA-Z0-9._-]+$/.test(filename)) return;
  const fullPath = path.join(UPLOADS_DIR, filename);
  if (fullPath.startsWith(UPLOADS_DIR) && fs.existsSync(fullPath)) {
    try {
      fs.unlinkSync(fullPath);
    } catch {
      // Ignore cleanup errors
    }
  }
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

ensureStorageDirs();

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '12mb' }));

// Health check
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true });
});

// Capsule midnight unlock status
app.get('/api/capsule/status', (_req: Request, res: Response) => {
  res.json(getUnlockStatus());
});

app.post('/api/capsule/unlock', (_req: Request, res: Response) => {
  writeState({ isPreviewUnlocked: true });
  res.json(getUnlockStatus());
});

app.post('/api/capsule/lock', (_req: Request, res: Response) => {
  writeState({ isPreviewUnlocked: false });
  res.json(getUnlockStatus());
});

// List friends (gated: only anonymized star coordinates while locked)
app.get('/api/friends', (_req: Request, res: Response) => {
  const status = getUnlockStatus();
  const friends = readFriends();

  if (!status.isUnlocked) {
    const lockedStars = friends.map((f) => ({
      id: f.id,
      constellationOrder: f.constellationOrder,
      position: f.position,
      starLabel: `Star ${f.constellationOrder}`,
      unlocked: false as const,
    }));
    res.json({ locked: true, stars: lockedStars, status });
    return;
  }

  const summaries = friends.map((f) => ({
    id: f.id,
    name: f.name,
    from: f.from,
    relationship: f.relationship,
    starLabel: f.starLabel,
    constellationOrder: f.constellationOrder,
    position: f.position,
    isFeatured: f.isFeatured,
    isPlaceholder: f.isPlaceholder,
    theme: f.theme,
    photoUrl: f.photoUrl,
    photoCaption: f.photoCaption,
    envelopeTitle: f.envelopeTitle,
    headline: f.headline,
    subtitle: f.subtitle,
    finalQuote: f.finalQuote,
    rollNote: f.rollNote,
    hasLetter: f.letter.length > 0,
    unlocked: true as const,
  }));

  res.json({ locked: false, friends: summaries, status });
});

// Full friend profile & letter (strictly gated behind midnight unlock)
app.get('/api/friends/:id', (req: Request, res: Response) => {
  const status = getUnlockStatus();
  if (!status.isUnlocked) {
    res.status(403).json({
      error: 'This profile unlocks at 12:00 AM on January 1, 2027.',
    });
    return;
  }

  const friendId = sanitizeText(req.params.id, 64);
  const friends = readFriends();
  const friend = friends.find((f) => f.id === friendId);

  if (!friend) {
    res.status(404).json({ error: 'Friend profile not found.' });
    return;
  }

  res.json({ ...friend, hasLetter: friend.letter.length > 0, unlocked: true });
});

// Upload actual photograph for a friend profile (preserves original file bytes & proportions)
app.post('/api/friends/:id/photo', (req: Request, res: Response) => {
  const status = getUnlockStatus();
  if (!status.isUnlocked) {
    res.status(403).json({ error: 'Unlock the capsule before attaching a photograph.' });
    return;
  }

  const friendId = sanitizeText(req.params.id, 64);
  const friends = readFriends();
  const idx = friends.findIndex((f) => f.id === friendId);
  if (idx === -1) {
    res.status(404).json({ error: 'Friend profile not found.' });
    return;
  }

  const { dataUrl } = req.body as { dataUrl?: unknown };
  if (typeof dataUrl !== 'string') {
    res.status(400).json({ error: 'Missing image data.' });
    return;
  }

  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,([A-Za-z0-9+/=]+)$/);
  if (!match) {
    res.status(400).json({ error: 'Unsupported image format. Please use JPG, PNG, WebP, or GIF.' });
    return;
  }

  const mime = match[1].toLowerCase();
  const ext = ALLOWED_IMAGE_MIME[mime];
  if (!ext) {
    res.status(400).json({ error: 'Unsupported image type. Please upload JPG, PNG, WebP, or GIF.' });
    return;
  }

  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
    res.status(400).json({ error: 'Image must be smaller than 8 MB.' });
    return;
  }

  const safeId = friendId.replace(/[^a-zA-Z0-9_-]/g, '');
  const uniqueName = `${safeId}-${crypto.randomBytes(6).toString('hex')}${ext}`;
  const filePath = path.join(UPLOADS_DIR, uniqueName);

  // Remove old upload if any
  safeRemoveUpload(friends[idx].photoUrl);
  fs.writeFileSync(filePath, buffer);

  const photoUrl = `/api/uploads/${uniqueName}`;
  friends[idx] = { ...friends[idx], photoUrl };
  writeFriends(friends);

  res.json({ photoUrl });
});

// Remove uploaded photograph
app.delete('/api/friends/:id/photo', (req: Request, res: Response) => {
  const status = getUnlockStatus();
  if (!status.isUnlocked) {
    res.status(403).json({ error: 'Unlock the capsule first.' });
    return;
  }

  const friendId = sanitizeText(req.params.id, 64);
  const friends = readFriends();
  const idx = friends.findIndex((f) => f.id === friendId);
  if (idx === -1) {
    res.status(404).json({ error: 'Friend profile not found.' });
    return;
  }

  safeRemoveUpload(friends[idx].photoUrl);
  friends[idx] = { ...friends[idx], photoUrl: null };
  writeFriends(friends);

  res.json({ ok: true });
});

// Update companion friend slot (never overwrites Dimpu unless explicitly edited via API)
app.put('/api/friends/:id', (req: Request, res: Response) => {
  const status = getUnlockStatus();
  if (!status.isUnlocked) {
    res.status(403).json({ error: 'Unlock the capsule first.' });
    return;
  }

  const friendId = sanitizeText(req.params.id, 64);
  const friends = readFriends();
  const idx = friends.findIndex((f) => f.id === friendId);
  if (idx === -1) {
    res.status(404).json({ error: 'Friend profile not found.' });
    return;
  }

  const existing = friends[idx];
  const body = req.body as Record<string, unknown>;
  const name = sanitizeText(body.name, 80) || existing.name;
  const relationship = sanitizeText(body.relationship, 120) || existing.relationship;
  const envelopeTitle = sanitizeText(body.envelopeTitle, 140) || existing.envelopeTitle;
  const headline = sanitizeText(body.headline, 140) || existing.headline;
  const subtitle = sanitizeText(body.subtitle, 180) || existing.subtitle;
  const finalQuote = sanitizeText(body.finalQuote, 260) || existing.finalQuote;

  let letter = existing.letter;
  if (typeof body.letterText === 'string' && body.letterText.trim().length > 0) {
    letter = body.letterText
      .split(/\n{2,}/)
      .map((block) => block.trim())
      .filter(Boolean)
      .slice(0, 40)
      .map((text) => ({ text: text.slice(0, 1000) }));
  }

  friends[idx] = {
    ...existing,
    name,
    starLabel: name,
    photoCaption: `${name} · ${relationship}`,
    relationship,
    envelopeTitle,
    headline,
    subtitle,
    finalQuote,
    letter,
    isPlaceholder: false,
  };

  writeFriends(friends);
  res.json({ ...friends[idx], hasLetter: friends[idx].letter.length > 0, unlocked: true });
});

// Serve uploaded photos safely
app.get('/api/uploads/:filename', (req: Request, res: Response) => {
  const filename = path.basename(String(req.params.filename || ''));
  if (!/^[a-zA-Z0-9._-]+$/.test(filename)) {
    res.status(400).end();
    return;
  }

  const ext = path.extname(filename).toLowerCase();
  const mimeMap: Record<string, string> = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.gif': 'image/gif',
  };
  const contentType = mimeMap[ext];
  if (!contentType) {
    res.status(400).end();
    return;
  }

  const fullPath = path.join(UPLOADS_DIR, filename);
  if (!fullPath.startsWith(UPLOADS_DIR) || !fs.existsSync(fullPath)) {
    res.status(404).end();
    return;
  }

  res.setHeader('Content-Type', contentType);
  res.setHeader('Cache-Control', 'public, max-age=86400');
  res.sendFile(fullPath);
});

async function startServer() {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get(/^(?!\/api).*/, (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`The 12:00 Time Capsule running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
