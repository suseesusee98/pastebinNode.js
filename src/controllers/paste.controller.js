const { poolPromise, sql } = require('../db/mssql');

// Helper: generate random 8-char ID
function generateId(length = 8) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// Create new paste
exports.createPaste = async (req, res) => {
  try {
    const { content, expires_at = null, max_views = null } = req.body;

    if (!content) {
      return res.status(400).json({ message: 'Content is required' });
    }

    const id = generateId(8);

    const pool = await poolPromise;
    await pool.request()
      .input('Id', sql.VarChar(10), id)
      .input('Content', sql.NVarChar(sql.MAX), content)
      .input('ExpiresAt', sql.DateTime, expires_at)
      .input('MaxViews', sql.Int, max_views)
      .query(`INSERT INTO pastes (id, content, created_at, expires_at, max_views)
              VALUES (@Id, @Content, GETDATE(), @ExpiresAt, @MaxViews)`);

    res.status(201).json({ message: 'Paste created successfully', id });
  } catch (err) {
    console.error('❌ Error creating paste:', err);
    res.status(500).json({ error: err.message });
  }
};

// Get all pastes
exports.getAllPastes = async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .query('SELECT * FROM pastes ORDER BY created_at DESC');
    res.json(result.recordset);
  } catch (err) {
    console.error('❌ Error fetching pastes:', err);
    res.status(500).json({ error: err.message });
  }
};

// Get single paste by ID and update views
exports.getPasteById = async (req, res) => {
  try {
    const { id } = req.params;
    const pool = await poolPromise;

    const pasteResult = await pool.request()
      .input('Id', sql.VarChar(10), id)
      .query('SELECT * FROM pastes WHERE id = @Id');

    const paste = pasteResult.recordset[0];
    if (!paste) return res.status(404).json({ message: 'Paste not found' });

    // Check max_views
    if (paste.max_views !== null && paste.current_views >= paste.max_views) {
      return res.status(403).json({ message: 'Paste view limit reached' });
    }

    // Increment current_views
    await pool.request()
      .input('Id', sql.VarChar(10), id)
      .query('UPDATE pastes SET current_views = current_views + 1 WHERE id = @Id');

    res.json(paste);
  } catch (err) {
    console.error('❌ Error fetching paste:', err);
    res.status(500).json({ error: err.message });
  }
};
