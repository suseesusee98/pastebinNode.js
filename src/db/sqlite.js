const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
require('dotenv').config();

// Determine DB path
let dbFile;

// Check if running on Vercel
if (process.env.VERCEL) {
  // Serverless environment: use /tmp folder (writable)
  const tmpDir = '/tmp';
  dbFile = path.join(tmpDir, 'pastebin.db');

  // If DB doesn't exist in /tmp, copy from project root
  const sourceDb = path.join(__dirname, '../pastebin.db'); // local DB in repo
  if (!fs.existsSync(dbFile)) {
    if (fs.existsSync(sourceDb)) {
      fs.copyFileSync(sourceDb, dbFile);
      console.log('📦 SQLite DB copied to /tmp for Vercel');
    } else {
      console.warn('⚠️ No local DB found. New DB will be created in /tmp');
    }
  }
} else {
  // Local development
  dbFile = process.env.SQLITE_DB_PATH || path.join(__dirname, '../pastebin.db');
}

// Connect to SQLite database
const db = new sqlite3.Database(dbFile, (err) => {
  if (err) {
    console.error('❌ Error connecting to SQLite:', err.message);
  } else {
    console.log(`✅ Connected to SQLite database at ${dbFile}`);

    // Auto-create 'pastes' table if it doesn't exist
    db.run(
      `CREATE TABLE IF NOT EXISTS pastes (
        id TEXT PRIMARY KEY,
        content TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        expires_at DATETIME NULL,
        max_views INTEGER NULL,
        current_views INTEGER DEFAULT 0
      )`,
      (err) => {
        if (err) {
          console.error('❌ Error creating table:', err.message);
        } else {
          console.log('✅ Table "pastes" is ready');
        }
      }
    );
  }
});

module.exports = db;
