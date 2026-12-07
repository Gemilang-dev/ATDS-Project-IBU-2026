import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const { Pool } = pg;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '..', 'dist');

const PORT = Number(process.env.PORT || 3001);
const DATABASE_URL = process.env.DATABASE_URL || '';

const VALID_MEMBERS = new Set(['S1', 'S2', 'S3', 'S4']);
const VALID_STATUSES = new Set(['todo', 'in_progress', 'done']);

// Initial balanced demo state matching src/data/projectData.ts
const INITIAL_TASK_STATES = [
  { task_id: 'w2-t1', assignee: 'S1', status: 'done' },
  { task_id: 'w2-t4', assignee: 'S2', status: 'in_progress' },
  { task_id: 'w3-t1', assignee: 'S2', status: 'in_progress' },
  { task_id: 'w3-t4', assignee: 'S3', status: 'todo' },
  { task_id: 'w4-t1', assignee: 'S3', status: 'in_progress' },
  { task_id: 'w4-t5', assignee: 'S4', status: 'todo' },
  { task_id: 'w5-t1', assignee: 'S1', status: 'todo' },
  { task_id: 'w5-t3', assignee: 'S4', status: 'todo' },
];

// PostgreSQL Pool (or in-memory fallback when DATABASE_URL is omitted locally)
let pool = null;
const memoryStore = new Map();

function seedMemoryStore() {
  memoryStore.clear();
  for (const row of INITIAL_TASK_STATES) {
    memoryStore.set(row.task_id, {
      taskId: row.task_id,
      assignee: row.assignee,
      status: row.status,
    });
  }
}

async function initDatabase() {
  if (!DATABASE_URL) {
    console.log('[ATDS Server] DATABASE_URL not set — running with in-memory store (local dev mode).');
    seedMemoryStore();
    return;
  }

  const isLocalDb =
    DATABASE_URL.includes('localhost') || DATABASE_URL.includes('127.0.0.1');

  pool = new Pool({
    connectionString: DATABASE_URL,
    ssl: isLocalDb ? false : { rejectUnauthorized: false },
  });

  await pool.query(`
    CREATE TABLE IF NOT EXISTS task_states (
      task_id TEXT PRIMARY KEY,
      assignee TEXT NULL,
      status TEXT NOT NULL DEFAULT 'todo',
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  // Seed initial demo state only if table is completely empty
  const { rows } = await pool.query('SELECT COUNT(*)::int AS count FROM task_states;');
  if (rows[0].count === 0) {
    await seedPostgres();
    console.log('[ATDS Server] Seeded initial ATDS project states into PostgreSQL.');
  } else {
    console.log(`[ATDS Server] Connected to PostgreSQL (${rows[0].count} task states loaded).`);
  }
}

async function seedPostgres() {
  if (!pool) return;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM task_states;');
    for (const row of INITIAL_TASK_STATES) {
      await client.query(
        `INSERT INTO task_states (task_id, assignee, status, updated_at)
         VALUES ($1, $2, $3, NOW())`,
        [row.task_id, row.assignee, row.status]
      );
    }
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function getAllStates() {
  if (!pool) {
    return Array.from(memoryStore.values());
  }
  const { rows } = await pool.query(
    'SELECT task_id AS "taskId", assignee, status FROM task_states ORDER BY task_id ASC;'
  );
  return rows;
}

async function upsertTaskState(taskId, assignee, status) {
  if (!pool) {
    memoryStore.set(taskId, { taskId, assignee, status });
    return { taskId, assignee, status };
  }
  const { rows } = await pool.query(
    `INSERT INTO task_states (task_id, assignee, status, updated_at)
     VALUES ($1, $2, $3, NOW())
     ON CONFLICT (task_id)
     DO UPDATE SET assignee = EXCLUDED.assignee, status = EXCLUDED.status, updated_at = NOW()
     RETURNING task_id AS "taskId", assignee, status;`,
    [taskId, assignee, status]
  );
  return rows[0];
}

// SSE connected clients for real-time team sync
const sseClients = new Set();

function broadcastEvent(payload) {
  const data = `data: ${JSON.stringify(payload)}\n\n`;
  for (const res of sseClients) {
    try {
      res.write(data);
    } catch {
      sseClients.delete(res);
    }
  }
}

const app = express();
app.use(express.json());

// Health endpoint
app.get('/api/health', async (_req, res) => {
  try {
    if (pool) {
      await pool.query('SELECT 1;');
    }
    res.json({
      ok: true,
      storage: pool ? 'postgresql' : 'memory',
      clients: sseClients.size,
    });
  } catch (err) {
    console.error('[ATDS Server] Health check failed:', err);
    res.status(500).json({ ok: false, error: 'Database connection error' });
  }
});

// Get all task states
app.get('/api/tasks', async (_req, res) => {
  try {
    const states = await getAllStates();
    res.json({ states, storage: pool ? 'postgresql' : 'memory' });
  } catch (err) {
    console.error('[ATDS Server] Failed to fetch tasks:', err);
    res.status(500).json({ error: 'Failed to load tasks' });
  }
});

// Update a single task's assignee and/or status
app.patch('/api/tasks/:taskId', async (req, res) => {
  try {
    const { taskId } = req.params;
    const { assignee, status } = req.body ?? {};

    if (!taskId || typeof taskId !== 'string' || taskId.length > 64) {
      return res.status(400).json({ error: 'Invalid taskId' });
    }

    const normalizedAssignee = assignee === null || assignee === undefined ? null : String(assignee);
    if (normalizedAssignee !== null && !VALID_MEMBERS.has(normalizedAssignee)) {
      return res.status(400).json({ error: 'Invalid assignee' });
    }

    const normalizedStatus = VALID_STATUSES.has(status) ? status : 'todo';
    const updated = await upsertTaskState(taskId, normalizedAssignee, normalizedStatus);

    broadcastEvent({ type: 'task_updated', state: updated });
    res.json({ state: updated });
  } catch (err) {
    console.error('[ATDS Server] Failed to update task:', err);
    res.status(500).json({ error: 'Failed to update task' });
  }
});

// Reset all tasks to initial balanced demo state
app.post('/api/tasks/reset', async (_req, res) => {
  try {
    if (pool) {
      await seedPostgres();
    } else {
      seedMemoryStore();
    }
    const states = await getAllStates();
    broadcastEvent({ type: 'full_sync', states });
    res.json({ states });
  } catch (err) {
    console.error('[ATDS Server] Failed to reset tasks:', err);
    res.status(500).json({ error: 'Failed to reset tasks' });
  }
});

// Real-time Server-Sent Events (SSE) stream
app.get('/api/events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  res.write(`data: ${JSON.stringify({ type: 'connected' })}\n\n`);
  sseClients.add(res);

  const heartbeat = setInterval(() => {
    try {
      res.write(': heartbeat\n\n');
    } catch {
      clearInterval(heartbeat);
      sseClients.delete(res);
    }
  }, 25000);

  req.on('close', () => {
    clearInterval(heartbeat);
    sseClients.delete(res);
  });
});

// Serve built React frontend (same origin — zero CORS!)
app.use(express.static(distDir));
app.get('/{*splat}', (_req, res) => {
  res.sendFile(path.join(distDir, 'index.html'));
});

initDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`[ATDS Server] Running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('[ATDS Server] Startup error:', err);
    process.exit(1);
  });
