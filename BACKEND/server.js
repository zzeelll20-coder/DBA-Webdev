import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mysql from 'mysql2/promise';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';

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

const sessions = new Map();

function requireStaff(req, res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  const session = sessions.get(token);
  if (!session) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  if (session.role !== 'Librarian' && session.role !== 'Admin') {
    return res.status(403).json({ error: 'Librarian or Admin role required.' });
  }
  req.user = session;
  next();
}

app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }
    const clean = String(email).trim().toLowerCase();
    const [rows] = await pool.query(
      'SELECT * FROM users WHERE LOWER(email) = ? OR LOWER(handle) = ? LIMIT 1',
      [clean, clean]
    );
    if (rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const user = rows[0];
    if (user.status === 'Suspended') {
      return res.status(403).json({ error: 'This account is currently Suspended.' });
    }
    const valid = await bcrypt.compare(String(password), user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const token = crypto.randomBytes(24).toString('hex');
    sessions.set(token, {
      user_id: user.user_id,
      role: user.role,
      handle: user.handle,
      email: user.email,
    });
    const { password_hash: _pw, ...safeUser } = user;
    res.status(200).json({ ok: true, token, user: safeUser });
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
    if (accountType === 'Librarian' || accountType === 'Admin') {
      return res.status(403).json({ error: 'Public registration cannot create Librarian or Admin accounts.' });
    }
    const role = accountType === 'Donor' ? 'Donor' : 'Member';
    if (role === 'Member' && !String(email).trim().toLowerCase().endsWith('@school.edu')) {
      return res.status(400).json({ error: 'Student accounts must use a @school.edu email address.' });
    }
    const memberCategory = role === 'Member' ? 'Student' : null;
    const userCode =
      role === 'Member'
        ? identifier || `2026-${Math.floor(1000 + Math.random() * 9000)}`
        : null;
    const organization = role === 'Donor' ? (identifier || 'Independent Donor') : null;
    const handle = String(email).split('@')[0];
    const passwordHash = await bcrypt.hash(String(password), 10);

    const [result] = await pool.query(
      `INSERT INTO users (user_code, full_name, email, phone, password_hash, role, member_category, organization, status, handle)
       VALUES (?, ?, ?, '', ?, ?, ?, ?, 'Active', ?)`,
      [userCode, name.trim(), email.trim(), passwordHash, role, memberCategory, organization, handle]
    );

    await pool.query(
      `INSERT INTO audit_logs (actor_handle, action_type, record_label, field_name, before_value, after_value)
       VALUES (?, 'Create', ?, 'Role', '—', ?)`,
      [handle, `${role} ${name.trim()}`, role]
    );

    const token = crypto.randomBytes(24).toString('hex');
    sessions.set(token, {
      user_id: result.insertId,
      role,
      handle,
      email: email.trim(),
    });

    res.status(201).json({
      ok: true,
      token,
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
    res.status(200).json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/books/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM books WHERE book_id = ? LIMIT 1', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Book not found.' });
    }
    res.status(200).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/books', requireStaff, async (req, res) => {
  try {
    const { barcode, title, author, isbn, category, shelf, total_copies, available_copies } = req.body;
    if (!barcode || !title || !author || !isbn || !category || !shelf || total_copies == null) {
      return res.status(400).json({ error: 'Missing required book fields.' });
    }
    const total = Number(total_copies);
    const avail = available_copies != null ? Number(available_copies) : total;
    if (Number.isNaN(total) || total < 1 || Number.isNaN(avail) || avail < 0 || avail > total) {
      return res.status(400).json({ error: 'Invalid copy counts.' });
    }
    const [result] = await pool.query(
      `INSERT INTO books (barcode, title, author, isbn, category, shelf, total_copies, available_copies)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [String(barcode).trim(), String(title).trim(), String(author).trim(), String(isbn).trim(), String(category).trim(), String(shelf).trim(), total, avail]
    );
    const [rows] = await pool.query('SELECT * FROM books WHERE book_id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'A book with this barcode already exists.' });
    }
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/books/:id', requireStaff, async (req, res) => {
  try {
    const [existing] = await pool.query('SELECT * FROM books WHERE book_id = ? LIMIT 1', [req.params.id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Book not found.' });
    }
    const cur = existing[0];
    const barcode = req.body.barcode != null ? String(req.body.barcode).trim() : cur.barcode;
    const title = req.body.title != null ? String(req.body.title).trim() : cur.title;
    const author = req.body.author != null ? String(req.body.author).trim() : cur.author;
    const isbn = req.body.isbn != null ? String(req.body.isbn).trim() : cur.isbn;
    const category = req.body.category != null ? String(req.body.category).trim() : cur.category;
    const shelf = req.body.shelf != null ? String(req.body.shelf).trim() : cur.shelf;
    const total = req.body.total_copies != null ? Number(req.body.total_copies) : cur.total_copies;
    const avail = req.body.available_copies != null ? Number(req.body.available_copies) : cur.available_copies;
    if (!barcode || !title || !author || !isbn || !category || !shelf || Number.isNaN(total) || total < 1 || Number.isNaN(avail) || avail < 0 || avail > total) {
      return res.status(400).json({ error: 'Invalid book fields.' });
    }
    await pool.query(
      `UPDATE books SET barcode = ?, title = ?, author = ?, isbn = ?, category = ?, shelf = ?, total_copies = ?, available_copies = ?
       WHERE book_id = ?`,
      [barcode, title, author, isbn, category, shelf, total, avail, req.params.id]
    );
    const [rows] = await pool.query('SELECT * FROM books WHERE book_id = ?', [req.params.id]);
    res.status(200).json(rows[0]);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'A book with this barcode already exists.' });
    }
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/books/:id', requireStaff, async (req, res) => {
  try {
    const [existing] = await pool.query('SELECT book_id FROM books WHERE book_id = ? LIMIT 1', [req.params.id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Book not found.' });
    }
    const [activeLoans] = await pool.query(
      "SELECT loan_id FROM loans WHERE book_id = ? AND status IN ('Active', 'Due soon', 'Overdue') LIMIT 1",
      [req.params.id]
    );
    if (activeLoans.length > 0) {
      return res.status(409).json({ error: 'Cannot delete a book with an active loan.' });
    }
    const [pastLoans] = await pool.query(
      'SELECT loan_id FROM loans WHERE book_id = ? LIMIT 1',
      [req.params.id]
    );
    if (pastLoans.length > 0) {
      return res.status(409).json({ error: 'Cannot delete a book with existing loan history.' });
    }
    await pool.query('DELETE FROM books WHERE book_id = ?', [req.params.id]);
    res.status(200).json({ ok: true, deletedId: Number(req.params.id) });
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
