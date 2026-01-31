const express = require('express');
const router = express.Router();
const pasteController = require('../controllers/paste.controller');

router.post('/paste', pasteController.createPaste);
router.get('/pastes', pasteController.getAllPastes);
router.get('/paste/:id', pasteController.getPasteById);

module.exports = router;
