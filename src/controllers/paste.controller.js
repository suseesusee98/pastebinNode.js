const db = require('../db/sqlite');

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
exports.createPaste = (req, res) => {
  const { content, expires_at = null, max_views = null } = req.body;

  if (!content) {
    return res.status(400).json({ message: 'Content is required' });
  }

  const id = generateId(8);
  const query = `
    INSERT INTO pastes (id, content, created_at, expires_at, max_views, current_views)
    VALUES (?, ?, datetime('now'), ?, ?, 0)
  `;

  db.run(query, [id, content, expires_at, max_views], function (err) {
    if (err) {
      console.error('❌ Error creating paste:', err.message);
      return res.status(500).json({ error: err.message });
    }
    res.status(201).json({ message: 'Paste created successfully', id });
  });
};

// Get all pastes
exports.getAllPastes = (req, res) => {
  const query = 'SELECT * FROM pastes ORDER BY created_at DESC';
  db.all(query, [], (err, rows) => {
    if (err) {
      console.error('❌ Error fetching pastes:', err.message);
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
};

// Get single paste by ID and update views
exports.getPasteById = (req, res) => {
  const { id } = req.params;

  db.get('SELECT * FROM pastes WHERE id = ?', [id], (err, paste) => {
    if (err) {
      console.error('❌ Error fetching paste:', err.message);
      return res.status(500).json({ error: err.message });
    }
    if (!paste) return res.status(404).json({ message: 'Paste not found' });

    // Check max_views
    if (paste.max_views !== null && paste.current_views >= paste.max_views) {
      return res.status(403).json({ message: 'Paste view limit reached' });
    }

    // Increment current_views
    db.run('UPDATE pastes SET current_views = current_views + 1 WHERE id = ?', [id], (err2) => {
      if (err2) console.error('❌ Error updating views:', err2.message);
      res.json(paste);
    });
  });
};
