const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');  // ✅ import cors
const pasteRoutes = require('./routes/paste.routes');

dotenv.config();
const app = express();

app.use(cors()); // ✅ allow frontend requests
app.use(express.json()); // parse JSON body

app.use('/api', pasteRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});
