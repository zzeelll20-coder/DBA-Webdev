import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mysql from 'mysql2/promise';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(cors());
app.use(express.json());
app.use('/covers', express.static(path.join(__dirname, '..', 'public', 'covers')));
app.use(express.static(path.join(__dirname, '..', 'vanilla')));

const dbName = process.env.DB_NAME || 'liblib_db';

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: dbName,
  allowPublicKeyRetrieval: true,
  waitForConnections: true,
  connectionLimit: 10,
});

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true, database: dbName });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('/api/users', async (_req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT user_id, user_code, full_name, email, phone, role, member_category, organization, status, handle FROM users ORDER BY user_id'
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/register', async (req, res) => {
  try {
    const { name, email, password, accountType, identifier } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }
    const role =
      accountType === 'Donor'
        ? 'Donor'
        : accountType === 'Librarian'
          ? 'Librarian'
          : accountType === 'Admin'
            ? 'Admin'
            : 'Member';
    if (role === 'Admin') {
      const [admins] = await pool.query("SELECT user_id FROM users WHERE role = 'Admin' LIMIT 1");
      if (admins.length > 0) {
        return res.status(403).json({ error: 'An Admin account already exists. Only one Admin is allowed.' });
      }
    }
    const memberCategory = role === 'Member' ? 'Student' : null;
    const userCode =
      role === 'Member' || role === 'Librarian'
        ? identifier || `${role === 'Librarian' ? 'L' : '2026'}-${Math.floor(1000 + Math.random() * 9000)}`
        : null;
    const organization = role === 'Donor' ? (identifier || 'Independent Donor') : null;
    const handle = String(email).split('@')[0];

    const [result] = await pool.query(
      `INSERT INTO users (user_code, full_name, email, phone, password_hash, role, member_category, organization, status, handle)
       VALUES (?, ?, ?, '', ?, ?, ?, ?, 'Active', ?)`,
      [userCode, name.trim(), email.trim(), `pw_${password}`, role, memberCategory, organization, handle]
    );

    await pool.query(
      `INSERT INTO audit_logs (actor_handle, action_type, record_label, field_name, before_value, after_value)
       VALUES (?, 'Create', ?, 'Role', '—', ?)`,
      [handle, `${role} ${name.trim()}`, role]
    );

    res.json({
      ok: true,
      user: {
        user_id: result.insertId,
        user_code: userCode,
        full_name: name.trim(),
        email: email.trim(),
        phone: '',
        role,
        member_category: memberCategory,
        organization,
        status: 'Active',
        handle,
      },
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/books', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM books ORDER BY is_new_donation DESC, book_id ASC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/loans/active', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM vw_active_loans_detail');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/borrow', async (req, res) => {
  try {
    const { memberId, bookId } = req.body;
    await pool.query('CALL sp_borrow_book(?, ?)', [Number(memberId), Number(bookId)]);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message });
  }
});

app.get('/api/audit', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM audit_logs ORDER BY log_id DESC LIMIT 50');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const port = Number(process.env.PORT || 4000);
app.listen(port, '127.0.0.1', () => {
  console.log(`Liblib API listening on http://127.0.0.1:${port} (db: ${dbName})`);
});
