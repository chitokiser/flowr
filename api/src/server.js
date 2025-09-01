// CommonJS 버전 (package.json에 "type": "module"이 없다는 가정)
// 만약 ESM을 쓰면 import 문법으로 바꿔드릴게요.

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const {
  DB_URL = 'mongodb://127.0.0.1:27017/flower',
  PORT = 4000,
  SITE_URL = 'http://localhost:3000',
} = process.env;

/* ---------- DB 연결 ---------- */
mongoose.set('strictQuery', true);
mongoose
  .connect(DB_URL)
  .then(() => console.log('[DB] connected:', DB_URL))
  .catch((err) => {
    console.error('[DB] connection error:', err.message);
    process.exit(1);
  });

/* ---------- 모델 ---------- */
const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    basePrice: { type: Number, required: true, min: 0 }, // ← 서버 기준 필수
    duration: { type: String, default: '' },             // "12h" 또는 "당일" 등 자유롭게
    coverImage: { type: String, default: '' },
    excludes: { type: [String], default: [] },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);
const Product = mongoose.model('Product', productSchema);

/* ---------- 앱/미들웨어 ---------- */
const app = express();
app.use(express.json({ limit: '2mb' }));
app.use(cors({
  origin: SITE_URL,
  credentials: true,
}));

// 프론트가 legacy 키(price, imageUrl)로 보낼 때도 허용
app.use((req, _res, next) => {
  if (req.body) {
    if (req.body.price != null && req.body.basePrice == null) {
      req.body.basePrice = Number(req.body.price);
    }
    if (req.body.imageUrl && !req.body.coverImage) {
      req.body.coverImage = req.body.imageUrl;
    }
  }
  next();
});

/* ---------- 라우트 ---------- */
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, mongo: mongoose.connection.readyState });
});

app.get('/api/products', async (_req, res, next) => {
  try {
    const list = await Product.find().sort({ createdAt: -1 });
    res.json(list);
  } catch (e) { next(e); }
});

app.get('/api/products/:id', async (req, res, next) => {
  try {
    const it = await Product.findById(req.params.id);
    if (!it) return res.status(404).json({ message: 'Not found' });
    res.json(it);
  } catch (e) { next(e); }
});

app.post('/api/products', async (req, res, next) => {
  try {
    const created = await Product.create(req.body);
    res.status(201).json(created);
  } catch (e) { next(e); }
});

app.patch('/api/products/:id', async (req, res, next) => {
  try {
    const updated = await Product.findByIdAndUpdate(
      req.params.id, req.body, { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ message: 'Not found' });
    res.json(updated);
  } catch (e) { next(e); }
});

app.delete('/api/products/:id', async (req, res, next) => {
  try {
    const r = await Product.findByIdAndDelete(req.params.id);
    if (!r) return res.status(404).json({ message: 'Not found' });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

/* ---------- 에러 핸들러 ---------- */
app.use((err, _req, res, _next) => {
  console.error('[API ERROR]', err);
  // Mongoose ValidationError 표준화
  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: 'ValidationError', errors: err.errors });
  }
  res.status(500).json({ message: 'ServerError' });
});

/* ---------- 리슨 ---------- */
app.listen(PORT, () => {
  console.log(`Flower Travel API running → http://localhost:${PORT}`);
});
