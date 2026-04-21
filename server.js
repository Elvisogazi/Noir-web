const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Security & middleware
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Rate limiter for API routes
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: 'Too many requests, please try again later.' }
});
app.use('/api', apiLimiter);

// ── In-memory data store (swap for DynamoDB/RDS on AWS) ──────────────────────
const data = {
  menu: [
    {
      id: 1, category: 'Signatures',
      items: [
        { name: 'Midnight Smoke', desc: 'Mezcal, activated charcoal, citrus, agave', price: 18 },
        { name: 'The Raven', desc: 'Bourbon, blackberry shrub, lemon, bitters', price: 16 },
        { name: 'Velvet Hour', desc: 'Vodka, elderflower, cucumber, prosecco', price: 15 },
        { name: 'Obsidian Sour', desc: 'Whiskey, black sesame, lemon, egg white', price: 17 },
      ]
    },
    {
      id: 2, category: 'Classics',
      items: [
        { name: 'Old Fashioned', desc: 'Bourbon, sugar, angostura, orange', price: 14 },
        { name: 'Negroni', desc: 'Gin, campari, sweet vermouth', price: 13 },
        { name: 'Martini', desc: 'Gin or vodka, dry vermouth, olive', price: 13 },
        { name: 'Daiquiri', desc: 'Rum, lime, sugar — perfectly balanced', price: 12 },
      ]
    },
    {
      id: 3, category: 'No-Proof',
      items: [
        { name: 'Shadow Garden', desc: 'Hibiscus, lemon, honey, soda', price: 9 },
        { name: 'Dark Matter', desc: 'Cold brew, coconut, vanilla, tonic', price: 9 },
      ]
    }
  ],

  events: [
    { id: 1, date: '2026-05-02', day: 'FRI', title: 'Jazz Night', desc: 'Live quartet every first Friday', time: '9 PM' },
    { id: 2, date: '2026-05-09', day: 'SAT', title: 'Cocktail Masterclass', desc: 'Learn from our head mixologist', time: '7 PM' },
    { id: 3, date: '2026-05-16', day: 'FRI', title: 'Vinyl Sessions', desc: 'Rare records, rare drinks', time: '8 PM' },
    { id: 4, date: '2026-05-23', day: 'SAT', title: 'Late Night Sessions', desc: 'DJ set til 3 AM', time: '10 PM' },
  ],

  reservations: [] // Stored in memory; use DynamoDB/RDS in production
};

// ── API Routes ────────────────────────────────────────────────────────────────

// GET menu
app.get('/api/menu', (req, res) => {
  res.json({ success: true, data: data.menu });
});

// GET events
app.get('/api/events', (req, res) => {
  res.json({ success: true, data: data.events });
});

// POST reservation
app.post('/api/reservations', (req, res) => {
  const { name, email, date, time, guests, notes } = req.body;

  if (!name || !email || !date || !time || !guests) {
    return res.status(400).json({ success: false, error: 'All required fields must be filled.' });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ success: false, error: 'Invalid email address.' });
  }

  const reservation = {
    id: Date.now(),
    name: name.trim(),
    email: email.trim().toLowerCase(),
    date,
    time,
    guests: parseInt(guests),
    notes: notes?.trim() || '',
    createdAt: new Date().toISOString()
  };

  data.reservations.push(reservation);

  console.log(`[RESERVATION] ${reservation.name} — ${reservation.date} at ${reservation.time} for ${reservation.guests}`);

  res.status(201).json({
    success: true,
    message: `Reservation confirmed for ${reservation.name}. See you on ${reservation.date}!`,
    id: reservation.id
  });
});

// Health check (for AWS ALB / ECS)
app.get('/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

// Serve frontend for all other routes (SPA fallback)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`\n🥃 Noir Bar running on http://localhost:${PORT}\n`);
});
