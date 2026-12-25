const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data.json');
const GST_RATE = 0.12;

function rooms(base) {
  return [
    { id: 'std', name: 'Standard Room', price: base, capacity: 2, units: 6, breakfast: false },
    { id: 'dlx', name: 'Deluxe Room', price: Math.round(base * 1.45 / 10) * 10 - 1, capacity: 3, units: 4, breakfast: true },
    { id: 'suite', name: 'Family Suite', price: Math.round(base * 2.3 / 10) * 10 - 1, capacity: 5, units: 2, breakfast: true }
  ];
}
function seed() {
  const raw = [
    ['H1', 'The Palm Court', 'Bengaluru', 'MG Road', 4.5, 3499, ['Wi-Fi', 'Breakfast', 'Gym', 'Parking']],
    ['H2', 'Sea Breeze Residency', 'Goa', 'Baga, North Goa', 4.3, 2799, ['Wi-Fi', 'Pool', 'Breakfast', 'Parking']],
    ['H3', 'Heritage Haveli Stay', 'Jaipur', 'Old City', 4.7, 4299, ['Wi-Fi', 'Breakfast', 'Restaurant']],
    ['H4', 'Marine Drive Suites', 'Mumbai', 'Marine Lines', 4.6, 7999, ['Wi-Fi', 'Gym', 'Restaurant', 'Parking']],
    ['H5', 'Capital Grand', 'New Delhi', 'Connaught Place', 4.4, 5499, ['Wi-Fi', 'Gym', 'Pool', 'Restaurant']],
    ['H6', 'Charminar View Inn', 'Hyderabad', 'Old City', 4.1, 1999, ['Wi-Fi', 'Breakfast', 'Parking']],
    ['H7', 'Backwater House', 'Kochi', 'Fort Kochi', 4.8, 3899, ['Wi-Fi', 'Breakfast', 'Pool']],
    ['H8', 'Anantapur Highway Inn', 'Anantapur', 'NH-44 Bypass', 3.9, 1499, ['Wi-Fi', 'Parking']]
  ];
  return {
    nextId: 100,
    hotels: raw.map(r => ({ id: r[0], name: r[1], city: r[2], area: r[3], rating: r[4], basePrice: r[5], amenities: r[6], sample: true, rooms: rooms(r[5]) })),
    bookings: []
  };
}
let db;
try { db = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); } catch { db = seed(); save(); }
function save() { fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2)); }
function nextId() { return db.nextId++; }
const clean = v => (typeof v === 'string' ? v.trim() : '');
const isDate = d => /^\d{4}-\d{2}-\d{2}$/.test(d || '') && !isNaN(Date.parse(d));
const validEmail = e => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(e || '').trim());
const validMobile = m => /^[6-9]\d{9}$/.test(String(m || '').trim());
const nights = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
const overlaps = (a1, b1, a2, b2) => a1 < b2 && a2 < b1;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.get('/health', (req, res) => res.json({ status: 'ok', project: '186-hotel-booking-system', timestamp: new Date().toISOString() }));

function validateHotel(b) {
  if (!clean(b.name)) return 'name is required';
  if (!clean(b.city)) return 'city is required';
  if (!(Number(b.basePrice) > 0)) return 'basePrice must be a number > 0';
  if (b.rating !== undefined && !(Number(b.rating) >= 0 && Number(b.rating) <= 5)) return 'rating must be 0-5';
  return null;
}
app.get('/api/hotels', (req, res) => {
  let list = db.hotels;
  if (req.query.city) list = list.filter(h => h.city.toLowerCase() === String(req.query.city).toLowerCase());
  if (req.query.maxPrice) list = list.filter(h => h.basePrice <= Number(req.query.maxPrice));
  if (req.query.minRating) list = list.filter(h => h.rating >= Number(req.query.minRating));
  if (req.query.amenity) list = list.filter(h => h.amenities.some(a => a.toLowerCase() === String(req.query.amenity).toLowerCase()));
  if (req.query.q) { const q = String(req.query.q).toLowerCase(); list = list.filter(h => (h.name + ' ' + h.city + ' ' + h.area).toLowerCase().includes(q)); }
  if (req.query.sort === 'price') list = [...list].sort((a, b) => a.basePrice - b.basePrice);
  if (req.query.sort === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);
  res.json(list);
});
app.get('/api/hotels/:id', (req, res) => {
  const h = db.hotels.find(x => String(x.id) === String(req.params.id));
  if (!h) return res.status(404).json({ error: 'hotel not found' });
  res.json(h);
});
app.post('/api/hotels', (req, res) => {
  const b = req.body || {}; const err = validateHotel(b);
  if (err) return res.status(400).json({ error: err });
  if (db.hotels.some(h => h.name.toLowerCase() === clean(b.name).toLowerCase() && h.city.toLowerCase() === clean(b.city).toLowerCase()))
    return res.status(409).json({ error: 'hotel with this name already exists in this city' });
  const base = Number(b.basePrice);
  const h = { id: 'H' + nextId(), name: clean(b.name), city: clean(b.city), area: clean(b.area), rating: Number(b.rating) || 0, basePrice: base, amenities: Array.isArray(b.amenities) ? b.amenities.map(String) : [], sample: false, rooms: rooms(base) };
  db.hotels.push(h); save(); res.status(201).json(h);
});
app.put('/api/hotels/:id', (req, res) => {
  const h = db.hotels.find(x => String(x.id) === String(req.params.id));
  if (!h) return res.status(404).json({ error: 'hotel not found' });
  const merged = { ...h, ...(req.body || {}) }; const err = validateHotel(merged);
  if (err) return res.status(400).json({ error: err });
  if (db.hotels.some(x => x.id !== h.id && x.name.toLowerCase() === clean(merged.name).toLowerCase() && x.city.toLowerCase() === clean(merged.city).toLowerCase()))
    return res.status(409).json({ error: 'hotel with this name already exists in this city' });
  Object.assign(h, { name: clean(merged.name), city: clean(merged.city), area: clean(merged.area), rating: Number(merged.rating) || 0, basePrice: Number(merged.basePrice), amenities: Array.isArray(merged.amenities) ? merged.amenities.map(String) : h.amenities });
  save(); res.json(h);
});
app.delete('/api/hotels/:id', (req, res) => {
  const i = db.hotels.findIndex(x => String(x.id) === String(req.params.id));
  if (i < 0) return res.status(404).json({ error: 'hotel not found' });
  if (db.bookings.some(b => b.hotelId === db.hotels[i].id && b.status === 'confirmed'))
    return res.status(409).json({ error: 'hotel has confirmed bookings and cannot be deleted' });
  const [removed] = db.hotels.splice(i, 1); save(); res.json({ deleted: true, hotel: removed });
});
app.get('/api/hotels/:id/availability', (req, res) => {
  const h = db.hotels.find(x => String(x.id) === String(req.params.id));
  if (!h) return res.status(404).json({ error: 'hotel not found' });
  const { checkIn, checkOut } = req.query;
  if (!isDate(checkIn) || !isDate(checkOut) || checkOut <= checkIn)
    return res.status(400).json({ error: 'checkIn and checkOut query params required (YYYY-MM-DD), checkOut after checkIn' });
  const result = h.rooms.map(room => {
    const booked = db.bookings.filter(b => b.hotelId === h.id && b.roomId === room.id && b.status === 'confirmed' && overlaps(checkIn, checkOut, b.checkIn, b.checkOut)).length;
    return { roomId: room.id, name: room.name, price: room.price, units: room.units, bookedUnits: booked, availableUnits: room.units - booked };
  });
  res.json({ hotelId: h.id, checkIn, checkOut, nights: nights(checkIn, checkOut), rooms: result });
});

app.get('/api/bookings', (req, res) => {
  let list = db.bookings;
  if (req.query.hotelId) list = list.filter(b => String(b.hotelId) === String(req.query.hotelId));
  if (req.query.status) list = list.filter(b => b.status === req.query.status);
  res.json(list);
});
app.get('/api/bookings/:id', (req, res) => {
  const b = db.bookings.find(x => x.id === Number(req.params.id));
  if (!b) return res.status(404).json({ error: 'booking not found' });
  res.json(b);
});
app.post('/api/bookings', (req, res) => {
  const b = req.body || {};
  if (!b.hotelId) return res.status(400).json({ error: 'hotelId is required' });
  if (!clean(b.roomId)) return res.status(400).json({ error: 'roomId is required (std, dlx or suite)' });
  if (!isDate(b.checkIn)) return res.status(400).json({ error: 'checkIn is required (YYYY-MM-DD)' });
  if (!isDate(b.checkOut)) return res.status(400).json({ error: 'checkOut is required (YYYY-MM-DD)' });
  if (b.checkOut <= b.checkIn) return res.status(400).json({ error: 'checkOut must be after checkIn' });
  const guests = b.guests === undefined ? 1 : Number(b.guests);
  if (!(Number.isInteger(guests) && guests >= 1)) return res.status(400).json({ error: 'guests must be an integer >= 1' });
  if (!clean(b.customerName)) return res.status(400).json({ error: 'customerName is required' });
  if (!validEmail(b.email)) return res.status(400).json({ error: 'valid email is required' });
  if (b.mobile && !validMobile(b.mobile)) return res.status(400).json({ error: 'mobile must be a 10-digit Indian number starting 6-9' });
  const hotel = db.hotels.find(h => String(h.id) === String(b.hotelId));
  if (!hotel) return res.status(404).json({ error: 'hotel not found' });
  const room = hotel.rooms.find(r => r.id === clean(b.roomId));
  if (!room) return res.status(404).json({ error: 'room type not found for this hotel' });
  if (guests > room.capacity) return res.status(400).json({ error: 'guests exceed room capacity of ' + room.capacity });
  const bookedUnits = db.bookings.filter(x => x.hotelId === hotel.id && x.roomId === room.id && x.status === 'confirmed' && overlaps(b.checkIn, b.checkOut, x.checkIn, x.checkOut)).length;
  if (bookedUnits >= room.units) return res.status(409).json({ error: 'no units of this room type available for the selected dates' });
  const n = nights(b.checkIn, b.checkOut);
  const subtotal = room.price * n;
  const gst = Math.round(subtotal * GST_RATE);
  const booking = { id: nextId(), hotelId: hotel.id, hotelName: hotel.name, city: hotel.city, roomId: room.id, roomName: room.name, checkIn: b.checkIn, checkOut: b.checkOut, nights: n, guests, pricePerNight: room.price, subtotal, gst, total: subtotal + gst, currency: 'INR', customerName: clean(b.customerName), email: clean(b.email), mobile: b.mobile || null, status: 'confirmed', createdAt: new Date().toISOString() };
  db.bookings.push(booking); save(); res.status(201).json(booking);
});
app.delete('/api/bookings/:id', (req, res) => {
  const booking = db.bookings.find(x => x.id === Number(req.params.id));
  if (!booking) return res.status(404).json({ error: 'booking not found' });
  if (booking.status === 'cancelled') return res.status(409).json({ error: 'booking already cancelled' });
  booking.status = 'cancelled'; booking.cancelledAt = new Date().toISOString(); save();
  res.json({ cancelled: true, booking });
});

app.use('/api', (req, res) => res.status(404).json({ error: 'route not found' }));
app.use((err, req, res, next) => res.status(400).json({ error: 'invalid JSON body' }));
app.listen(PORT, () => console.log('186-hotel-booking-system listening on port ' + PORT));
