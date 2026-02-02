const express = require('express');
const router = express.Router();

// Use the SQLite controller
const pasteController = require('../controllers/paste.controller');

// Create a new paste
router.post('/paste', pasteController.createPaste);

// Get all pastes
router.get('/pastes', pasteController.getAllPastes);

// Get single paste by ID and increment view count
router.get('/paste/:id', pasteController.getPasteById);

module.exports = router;
