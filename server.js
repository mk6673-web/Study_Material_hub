/* server.js content omitted for brevity (same as provided in project) */
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/studyhub_v2';

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(express.static(path.join(__dirname, 'public')));

mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

const resourceSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  type: { type: String, enum: ['notes','pyq','semester','other'], default: 'other' },
  subject: { type: String, default: '' },
  semester: { type: String, default: '' },
  fileUrl: { type: String, default: '' },
  fileName: { type: String, default: '' },
  filePath: { type: String, default: '' },
  fileType: { type: String, default: '' },
  uploader: { type: String, default: 'Anonymous' },
  uploadDate: { type: Date, default: Date.now },
  downloads: { type: Number, default: 0 }
});

const Resource = mongoose.model('Resource', resourceSchema);

const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const safe = Date.now() + '-' + Math.round(Math.random()*1e9) + '-' + file.originalname.replace(/\s+/g,'_');
    cb(null, safe);
  }
});

const upload = multer({ storage, limits: { fileSize: 50 * 1024 * 1024 } });

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.get('/api/resources', async (req, res) => {
  try {
    const items = await Resource.find().sort({ uploadDate: -1 }).limit(1000);
    res.json({ success: true, data: items });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post('/api/resources/upload', upload.single('file'), async (req, res) => {
  try {
    const body = req.body || {};
    if (!req.file && !body.fileUrl) {
      return res.status(400).json({ success: false, message: 'Provide a file (multipart form-data field `file`) or a fileUrl in the body.' });
    }
    const r = new Resource({
      title: body.title || (req.file && req.file.originalname) || 'Untitled',
      description: body.description || '',
      type: body.type || 'other',
      subject: body.subject || '',
      semester: body.semester || '',
      fileUrl: body.fileUrl || '',
      fileName: req.file ? req.file.filename : '',
      filePath: req.file ? path.relative(__dirname, req.file.path) : '',
      fileType: req.file ? req.file.mimetype : (body.fileType || ''),
      uploader: body.uploader || 'Anonymous'
    });
    await r.save();
    res.json({ success: true, data: r });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.get('/api/resources/download/:id', async (req, res) => {
  try {
    const r = await Resource.findById(req.params.id);
    if (!r) return res.status(404).json({ success: false, message: 'Not found' });
    if (r.fileUrl) {
      r.downloads = (r.downloads || 0) + 1;
      await r.save();
      return res.redirect(r.fileUrl);
    }
    if (!r.filePath) return res.status(404).json({ success: false, message: 'No file stored for this resource' });
    const absolute = path.join(__dirname, r.filePath);
    if (!fs.existsSync(absolute)) return res.status(404).json({ success: false, message: 'File missing on server' });
    r.downloads = (r.downloads || 0) + 1;
    await r.save();
    res.download(absolute, r.fileName || path.basename(absolute));
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.get('*', (req, res) => {
  const index = path.join(__dirname, 'public', 'index.html');
  if (fs.existsSync(index)) return res.sendFile(index);
  res.status(404).send('Not found');
});

app.listen(PORT, () => console.log(`Study Hub v2 listening on http://localhost:${PORT}`));
