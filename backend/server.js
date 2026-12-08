require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'local-student-demo-secret-change-me';

const seedProducts = [
  { id: 1, name: 'SonicWave Headphones', category: 'Audio', price: 2499, old: 3499, rating: '4.8', tag: 'BESTSELLER', emoji: '🎧', desc: 'Immersive sound with cushioned comfort.' },
  { id: 2, name: 'Pulse Smartwatch', category: 'Wearables', price: 3299, old: 4299, rating: '4.6', tag: 'TRENDING', emoji: '⌚', desc: 'Fitness tracking meets everyday style.' },
  { id: 3, name: 'Nova X Smartphone', category: 'Phones', price: 18999, old: 21999, rating: '4.7', tag: 'POPULAR', emoji: '📱', desc: 'Brilliant display and all-day performance.' },
  { id: 4, name: 'Boom Mini Speaker', category: 'Audio', price: 1799, old: 2499, rating: '4.5', tag: 'DEAL', emoji: '🔊', desc: 'Big sound in a compact design.' },
  { id: 5, name: 'AirLite Laptop', category: 'Computers', price: 54999, old: 61999, rating: '4.9', tag: 'TOP RATED', emoji: '💻', desc: 'Powerful everyday productivity companion.' },
  { id: 6, name: 'SnapPro Camera', category: 'Cameras', price: 28999, old: 32999, rating: '4.6', tag: 'NEW', emoji: '📷', desc: 'Capture moments with crisp detail.' },
  { id: 7, name: 'Type-C Fast Charger', category: 'Accessories', price: 899, old: 1299, rating: '4.4', tag: 'VALUE', emoji: '🔌', desc: 'Compact charging for compatible devices.' },
  { id: 8, name: 'Studio Wireless Buds', category: 'Audio', price: 2199, old: 2999, rating: '4.7', tag: 'POPULAR', emoji: '🎶', desc: 'Pocket-sized audio for life on the go.' }
];
let memoryProducts = [...seedProducts];
let memoryUsers = [];
let memoryOrders = [];
let dbConnected = false;

const productSchema = new mongoose.Schema({
  id: { type: Number, unique: true, required: true }, name: String, category: String,
  price: Number, old: Number, rating: String, tag: String, emoji: String, desc: String
}, { timestamps: true });
const userSchema = new mongoose.Schema({
  name: { type: String, required: true }, email: { type: String, unique: true, required: true, lowercase: true },
  passwordHash: { type: String, required: true }, role: { type: String, default: 'customer' }
}, { timestamps: true });
const orderSchema = new mongoose.Schema({
  orderId: { type: String, unique: true }, customer: { name: String, email: String, address: String },
  items: [{ productId: Number, name: String, price: Number, quantity: Number }], total: Number,
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }, status: { type: String, default: 'Placed (demo)' }
}, { timestamps: true });

const Product = mongoose.model('Product', productSchema);
const User = mongoose.model('User', userSchema);
const Order = mongoose.model('Order', orderSchema);

function publicUser(user) { return { id: String(user._id || user.id), name: user.name, email: user.email, role: user.role || 'customer' }; }
function signToken(user) { return jwt.sign({ id: String(user._id || user.id), email: user.email, role: user.role || 'customer' }, JWT_SECRET, { expiresIn: '2h' }); }
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return res.status(401).json({ message: 'Please sign in first.' });
  try { req.user = jwt.verify(token, JWT_SECRET); next(); }
  catch { return res.status(401).json({ message: 'Session expired or invalid. Please sign in again.' }); }
}

app.get('/', (req, res) => res.json({ message: 'ElectroMart API is running', database: dbConnected ? 'MongoDB connected' : 'In-memory demo mode', endpoints: ['/api/health', '/api/products', '/api/auth/signup', '/api/auth/login', '/api/orders'] }));
app.get('/api/health', (req, res) => res.json({ status: 'ok', database: dbConnected ? 'connected' : 'memory-demo' }));

app.get('/api/products', async (req, res, next) => {
  try {
    const products = dbConnected ? await Product.find().select('-_id id name category price old rating tag emoji desc').lean() : memoryProducts;
    res.json(products);
  } catch (e) { next(e); }
});

app.post('/api/auth/signup', async (req, res, next) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    if (name.length < 2) return res.status(400).json({ message: 'Name must be at least 2 characters.' });
    if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ message: 'Enter a valid email address.' });
    if (password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters.' });
    const existing = dbConnected ? await User.findOne({ email }) : memoryUsers.find(u => u.email === email);
    if (existing) return res.status(409).json({ message: 'An account with this email already exists.' });
    const passwordHash = await bcrypt.hash(password, 10);
    const user = dbConnected ? await User.create({ name, email, passwordHash }) : { id: crypto.randomUUID(), name, email, passwordHash, role: 'customer' };
    if (!dbConnected) memoryUsers.push(user);
    res.status(201).json({ token: signToken(user), user: publicUser(user) });
  } catch (e) { if (e.code === 11000) return res.status(409).json({ message: 'An account with this email already exists.' }); next(e); }
});

app.post('/api/auth/login', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const user = dbConnected ? await User.findOne({ email }) : memoryUsers.find(u => u.email === email);
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) return res.status(401).json({ message: 'Email or password is incorrect.' });
    res.json({ token: signToken(user), user: publicUser(user) });
  } catch (e) { next(e); }
});

app.post('/api/orders', async (req, res, next) => {
  try {
    const customer = req.body.customer || {};
    const name = String(customer.name || '').trim();
    const email = String(customer.email || '').trim().toLowerCase();
    const address = String(customer.address || '').trim();
    const inputItems = Array.isArray(req.body.items) ? req.body.items : [];
    if (!name || !/^\S+@\S+\.\S+$/.test(email) || !address) return res.status(400).json({ message: 'Valid name, email and delivery address are required.' });
    if (!inputItems.length) return res.status(400).json({ message: 'Your cart is empty.' });
    const cleanItems = [];
    for (const item of inputItems) {
      const productId = Number(item.productId), quantity = Number(item.quantity);
      if (!Number.isInteger(productId) || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) return res.status(400).json({ message: 'Invalid product or quantity.' });
      const product = dbConnected ? await Product.findOne({ id: productId }).lean() : memoryProducts.find(p => p.id === productId);
      if (!product) return res.status(400).json({ message: `Product ${productId} was not found.` });
      cleanItems.push({ productId, name: product.name, price: product.price, quantity });
    }
    const total = cleanItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const orderId = `EM-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const orderData = { orderId, customer: { name, email, address }, items: cleanItems, total, userId: req.user && mongoose.isValidObjectId(req.user.id) ? req.user.id : null, status: 'Placed (demo)' };
    let saved;
    if (dbConnected) saved = await Order.create(orderData);
    else { saved = { ...orderData, _id: crypto.randomUUID(), createdAt: new Date().toISOString() }; memoryOrders.push(saved); }
    res.status(201).json({ orderId: saved.orderId, total: saved.total, status: saved.status, message: 'Demo order saved successfully.' });
  } catch (e) { next(e); }
});

app.get('/api/orders/my', requireAuth, async (req, res, next) => {
  try {
    const orders = dbConnected ? await Order.find({ userId: req.user.id }).sort({ createdAt: -1 }).select('-customer.address').lean() : memoryOrders.filter(o => o.userId === req.user.id).map(({ customer, ...o }) => ({ ...o, customer: { name: customer.name, email: customer.email } }));
    res.json(orders);
  } catch (e) { next(e); }
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Server error. Check the backend terminal for details.' });
});

async function start() {
  if (process.env.MONGODB_URI) {
    try {
      await mongoose.connect(process.env.MONGODB_URI);
      dbConnected = true;
      if (await Product.countDocuments() === 0) await Product.insertMany(seedProducts);
      console.log('MongoDB connected. Products are stored in the database.');
    } catch (e) {
      console.error('MongoDB connection failed; starting in in-memory demo mode:', e.message);
      dbConnected = false;
    }
  } else {
    console.log('MONGODB_URI not set: using in-memory demo mode. Data resets when the server restarts.');
  }
  app.listen(PORT, () => console.log(`ElectroMart API listening at http://localhost:${PORT}`));
}
start();
