'use strict';
/* #186 Hotel Booking System - Advanced. Demo only: sample data, no real booking. */
var STORE_KEY = 'tousi186_hotel_v1';
var GST_RATE = 0.12;

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function fmt(n) { return 'Rs. ' + Math.round(Number(n) || 0).toLocaleString('en-IN'); }
function uid(prefix) { return prefix + '-' + Date.now().toString(36).toUpperCase() + Math.floor(Math.random() * 900 + 100); }
function todayISO(offsetDays) {
  var d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + (offsetDays || 0));
  return d.toISOString().slice(0, 10);
}
function parseISO(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(s || ''))) return null;
  var p = String(s).split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]);
  if (d.getFullYear() !== +p[0] || d.getMonth() !== +p[1] - 1 || d.getDate() !== +p[2]) return null;
  return d;
}
function nightsBetween(a, b) {
  var d1 = parseISO(a), d2 = parseISO(b);
  if (!d1 || !d2) return 0;
  return Math.round((d2 - d1) / 86400000);
}
function prettyDate(s) {
  var d = parseISO(s); if (!d) return esc(s);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}
function validMobile(m) { return /^[6-9]\d{9}$/.test(String(m || '').trim()); }
function validEmail(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(e || '').trim()); }

function rooms(base) {
  return [
    { id: 'std', name: 'Standard Room', price: base, capacity: 2, beds: '1 queen bed', size: 260, units: 6, breakfast: false, refund: 'Free cancellation (demo)' },
    { id: 'dlx', name: 'Deluxe Room', price: Math.round(base * 1.45 / 10) * 10 - 1, capacity: 3, beds: '1 king bed + sofa', size: 360, units: 4, breakfast: true, refund: 'Free cancellation (demo)' },
    { id: 'suite', name: 'Family Suite', price: Math.round(base * 2.3 / 10) * 10 - 1, capacity: 5, beds: '2 bedrooms, 2 beds', size: 640, units: 2, breakfast: true, refund: 'Partial refund (demo)' }
  ];
}
function seedHotels() {
  var raw = [
    ['H1', 'The Palm Court', 'Bengaluru', 'MG Road', 4.5, 1284, 3499, ['Wi-Fi', 'Breakfast', 'Gym', 'Parking'], 'Business-friendly stay near the metro with a quiet courtyard.', '#14524e'],
    ['H2', 'Sea Breeze Residency', 'Goa', 'Baga, North Goa', 4.3, 962, 2799, ['Wi-Fi', 'Pool', 'Breakfast', 'Parking'], 'Sample beach-side property a short walk from Baga beach.', '#1d6b7a'],
    ['H3', 'Heritage Haveli Stay', 'Jaipur', 'Old City', 4.7, 1730, 4299, ['Wi-Fi', 'Breakfast', 'Restaurant'], 'Restored haveli rooms around a central courtyard in the Pink City.', '#9a5a24'],
    ['H4', 'Marine Drive Suites', 'Mumbai', 'Marine Lines', 4.6, 2210, 7999, ['Wi-Fi', 'Gym', 'Restaurant', 'Parking'], 'Sea-facing sample suites on the Marine Drive stretch.', '#274156'],
    ['H5', 'Capital Grand', 'New Delhi', 'Connaught Place', 4.4, 1985, 5499, ['Wi-Fi', 'Gym', 'Pool', 'Restaurant'], 'Central Delhi stay for work trips and sightseeing.', '#5b3a29'],
    ['H6', 'Charminar View Inn', 'Hyderabad', 'Old City', 4.1, 640, 1999, ['Wi-Fi', 'Breakfast', 'Parking'], 'Budget sample inn with old-city views and biryani nearby.', '#6b4423'],
    ['H7', 'Marina Bay Residency', 'Chennai', 'Mylapore', 4.2, 815, 2599, ['Wi-Fi', 'Breakfast', 'Parking'], 'Calm Mylapore base near temples and Marina beach.', '#31572c'],
    ['H8', 'Backwater House', 'Kochi', 'Fort Kochi', 4.8, 1105, 3899, ['Wi-Fi', 'Breakfast', 'Pool'], 'Slow sample stay among Fort Kochi lanes and Chinese fishing nets.', '#386641'],
    ['H9', 'Lake Pichola Palace Stay', 'Udaipur', 'Lake Pichola', 4.9, 1540, 8999, ['Wi-Fi', 'Pool', 'Restaurant', 'Breakfast'], 'Premium sample lake-view rooms in the City of Lakes.', '#7f5539'],
    ['H10', 'Himalayan Foothill Lodge', 'Dehradun', 'Rajpur Road', 4.4, 520, 2299, ['Wi-Fi', 'Parking', 'Breakfast'], 'Green sample lodge on the road towards Mussoorie.', '#3a5a40'],
    ['H11', 'Salt Lake Business Hotel', 'Kolkata', 'Salt Lake Sector V', 4.0, 733, 2899, ['Wi-Fi', 'Gym', 'Parking', 'Restaurant'], 'Practical sample hotel for Sector V work trips.', '#44415a'],
    ['H12', 'Anantapur Highway Inn', 'Anantapur', 'NH-44 Bypass', 3.9, 310, 1499, ['Wi-Fi', 'Parking'], 'Simple sample highway stop with large parking for road trips.', '#8a6d3b']
  ];
  return raw.map(function (r) {
    return { id: r[0], name: r[1], city: r[2], area: r[3], rating: r[4], reviews: r[5], basePrice: r[6], amenities: r[7], desc: r[8], color: r[9], custom: false, rooms: rooms(r[6]) };
  });
}
function seedBookings() {
  return [{
    id: 'DEMO-HBK-1001', hotelId: 'H2', hotelName: 'Sea Breeze Residency', city: 'Goa', roomId: 'dlx', roomName: 'Deluxe Room',
    checkin: todayISO(7), checkout: todayISO(9), nights: 2, adults: 2, children: 0, roomsCount: 1,
    guestName: 'Sample Guest', mobile: '98XXXXXXXX', email: '', requests: '',
    nightly: 4059, subtotal: 8118, taxes: 974, total: 9092, status: 'confirmed', createdAt: todayISO(0)
  }];
}
function defaultState() { return { hotels: seedHotels(), bookings: seedBookings() }; }

var state = loadState();
var selectedAmenities = {};
var pendingBooking = null;

function loadState() {
  try {
    var raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.hotels) && Array.isArray(parsed.bookings) && parsed.hotels.length) return parsed;
    }
  } catch (e) { /* file:// or private mode: fall back to memory */ }
  return defaultState();
}
function saveState() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* keep running in memory */ }
}
function $(id) { return document.getElementById(id); }
var toastTimer = null;
function toast(msg) {
  var t = $('toast'); t.textContent = msg; t.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.hidden = true; }, 3400);
}

function searchParams() {
  return {
    q: $('q').value.trim().toLowerCase(), city: $('cityFilter').value,
    checkin: $('checkin').value, checkout: $('checkout').value,
    adults: parseInt($('adults').value, 10) || 1, children: parseInt($('children').value, 10) || 0,
    roomsCount: parseInt($('roomsWanted').value, 10) || 1,
    maxPrice: parseInt($('maxPrice').value, 10) || 0,
    minRating: parseFloat($('minRating').value) || 0, sortBy: $('sortBy').value
  };
}
function validateDates(checkin, checkout) {
  var n = nightsBetween(checkin, checkout);
  if (!parseISO(checkin) || !parseISO(checkout)) return 'Pick both check-in and check-out dates.';
  if (checkin < todayISO(0)) return 'Check-in cannot be in the past.';
  if (n < 1) return 'Check-out must be at least one night after check-in.';
  if (n > 30) return 'Demo bookings are limited to 30 nights.';
  return '';
}
function overlaps(aIn, aOut, bIn, bOut) { return aIn < bOut && bIn < aOut; }
function roomsLeft(hotel, room, checkin, checkout) {
  var used = 0;
  state.bookings.forEach(function (b) {
    if (b.status === 'confirmed' && b.hotelId === hotel.id && b.roomId === room.id && overlaps(checkin, checkout, b.checkin, b.checkout)) used += b.roomsCount;
  });
  return Math.max(0, room.units - used);
}
function priceBreakdown(nightly, nights, roomsCount) {
  var subtotal = nightly * nights * roomsCount;
  var taxes = Math.round(subtotal * GST_RATE);
  return { nightly: nightly, nights: nights, roomsCount: roomsCount, subtotal: subtotal, taxes: taxes, total: subtotal + taxes };
}
function hotelArt(h) {
  var wins = '';
  for (var r = 0; r < 3; r++) for (var c = 0; c < 6; c++) {
    var lit = ((r * 7 + c * 3 + h.name.length) % 3 !== 0);
    wins += '<rect x="' + (52 + c * 38) + '" y="' + (34 + r * 30) + '" width="20" height="16" rx="2" fill="' + (lit ? '#f2d492' : '#274b48') + '"/>';
  }
  return '<svg viewBox="0 0 340 150" role="img" aria-label="Illustration of ' + esc(h.name) + '">' +
    '<rect width="340" height="150" fill="' + esc(h.color) + '"/>' +
    '<circle cx="298" cy="30" r="16" fill="#f2d492"/>' +
    '<rect x="38" y="22" width="264" height="112" rx="6" fill="#123332"/>' + wins +
    '<rect x="152" y="104" width="36" height="30" rx="3" fill="#d9a441"/>' +
    '<rect y="134" width="340" height="16" fill="#0b2423"/></svg>';
}
function starSvg() {
  return '<svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.2 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z" fill="#fff"/></svg>';
}

function filteredHotels(p) {
  var list = state.hotels.filter(function (h) {
    if (p.city && h.city !== p.city) return false;
    if (h.basePrice > 0 && p.maxPrice && h.basePrice > p.maxPrice) return false;
    if (h.rating < p.minRating) return false;
    if (p.q) {
      var hay = (h.name + ' ' + h.city + ' ' + h.area + ' ' + h.desc).toLowerCase();
      if (hay.indexOf(p.q) === -1) return false;
    }
    for (var a in selectedAmenities) if (selectedAmenities[a] && h.amenities.indexOf(a) === -1) return false;
    return true;
  });
  var by = {
    priceLow: function (a, b) { return a.basePrice - b.basePrice; },
    priceHigh: function (a, b) { return b.basePrice - a.basePrice; },
    rating: function (a, b) { return b.rating - a.rating; },
    name: function (a, b) { return a.name.localeCompare(b.name); },
    recommended: function (a, b) { return (b.rating * 1000 - b.basePrice / 10) - (a.rating * 1000 - a.basePrice / 10); }
  };
  return list.sort(by[p.sortBy] || by.recommended);
}

function renderCities() {
  var sel = $('cityFilter'), current = sel.value, cities = {};
  state.hotels.forEach(function (h) { cities[h.city] = true; });
  sel.innerHTML = '<option value="">All cities</option>' + Object.keys(cities).sort().map(function (c) {
    return '<option value="' + esc(c) + '">' + esc(c) + '</option>';
  }).join('');
  sel.value = current;
}
function renderAmenities() {
  var all = {};
  state.hotels.forEach(function (h) { h.amenities.forEach(function (a) { all[a] = true; }); });
  $('amenityRow').innerHTML = Object.keys(all).sort().map(function (a) {
    return '<button type="button" class="chip' + (selectedAmenities[a] ? ' on' : '') + '" data-amenity="' + esc(a) + '">' + esc(a) + '</button>';
  }).join('');
  Array.prototype.forEach.call(document.querySelectorAll('[data-amenity]'), function (btn) {
    btn.addEventListener('click', function () {
      var a = btn.getAttribute('data-amenity');
      selectedAmenities[a] = !selectedAmenities[a];
      renderAmenities(); renderHotels();
    });
  });
}
function renderHotels() {
  var p = searchParams();
  var err = validateDates(p.checkin, p.checkout);
  $('searchError').textContent = err;
  var nights = nightsBetween(p.checkin, p.checkout);
  $('staySummary').textContent = err ? '' :
    prettyDate(p.checkin) + ' to ' + prettyDate(p.checkout) + ' - ' + nights + (nights === 1 ? ' night' : ' nights') +
    ', ' + p.adults + ' adults, ' + p.children + ' children, ' + p.roomsCount + (p.roomsCount === 1 ? ' room' : ' rooms') + '. Prices are sample demo prices.';
  var list = err ? [] : filteredHotels(p);
  $('resultCount').textContent = err ? '' : list.length + (list.length === 1 ? ' stay' : ' stays') + ' found (sample data)';
  $('emptyState').hidden = list.length !== 0;
  $('hotelGrid').innerHTML = list.map(function (h) {
    var total = priceBreakdown(h.basePrice, nights, p.roomsCount);
    return '<article class="hotel-card"><div class="hotel-art">' + hotelArt(h) + '</div><div class="hotel-body">' +
      '<h3>' + esc(h.name) + '</h3><p class="loc">' + esc(h.area) + ', ' + esc(h.city) + (h.custom ? ' - added by you (demo)' : '') + '</p>' +
      '<div class="rating-row"><span class="rating-badge">' + starSvg() + ' ' + h.rating.toFixed(1) + '</span><span>' + h.reviews.toLocaleString('en-IN') + ' sample reviews</span></div>' +
      '<p class="meta">' + esc(h.desc) + '</p>' +
      '<div class="tagrow">' + h.amenities.map(function (a) { return '<span class="tag">' + esc(a) + '</span>'; }).join('') + '</div>' +
      '<div class="card-foot"><div class="price">' + fmt(h.basePrice) + '<small>per night + taxes. ' + fmt(total.total) + ' for ' + nights + (nights === 1 ? ' night' : ' nights') + '</small></div>' +
      '<button class="btn primary small" data-view-hotel="' + esc(h.id) + '">View rooms</button></div></div></article>';
  }).join('');
  Array.prototype.forEach.call(document.querySelectorAll('[data-view-hotel]'), function (btn) {
    btn.addEventListener('click', function () { openHotel(btn.getAttribute('data-view-hotel')); });
  });
}

function openHotel(id) {
  var h = state.hotels.filter(function (x) { return x.id === id; })[0];
  if (!h) return;
  var p = searchParams(), nights = nightsBetween(p.checkin, p.checkout);
  var guests = p.adults + p.children;
  $('detailBody').innerHTML =
    '<p class="kicker" style="color:#b9822e">Sample property - demo</p><h2 id="detailTitle">' + esc(h.name) + '</h2>' +
    '<p class="loc">' + esc(h.area) + ', ' + esc(h.city) + ' - rating ' + h.rating.toFixed(1) + ' from ' + h.reviews.toLocaleString('en-IN') + ' sample reviews</p>' +
    '<p>' + esc(h.desc) + '</p><div class="tagrow">' + h.amenities.map(function (a) { return '<span class="tag">' + esc(a) + '</span>'; }).join('') + '</div>' +
    '<p class="hint" style="margin-top:12px">' + prettyDate(p.checkin) + ' to ' + prettyDate(p.checkout) + ' - ' + nights + ' nights, ' + guests + ' guests, ' + p.roomsCount + ' room(s). Availability below is simulated from demo bookings.</p>' +
    '<div class="room-list">' + h.rooms.map(function (room) {
      var left = roomsLeft(h, room, p.checkin, p.checkout);
      var fits = room.capacity * p.roomsCount >= guests;
      var price = priceBreakdown(room.price, nights, p.roomsCount);
      var canBook = left >= p.roomsCount && fits;
      var note = !fits ? '<span class="soldout">Too small for ' + guests + ' guests in ' + p.roomsCount + ' room(s)</span>'
        : left < p.roomsCount ? '<span class="soldout">Sold out for these dates (demo)</span>'
        : '<span class="left">' + left + ' room(s) left for these dates (demo)</span>';
      return '<div class="room"><div><h4>' + esc(room.name) + '</h4><p class="meta">Sleeps ' + room.capacity + ' - ' + esc(room.beds) + ' - ' + room.size + ' sq ft<br>' +
        (room.breakfast ? 'Breakfast included. ' : 'Breakfast not included. ') + esc(room.refund) + '<br>' + note + '</p></div>' +
        '<div><div class="price">' + fmt(room.price) + '<small>per night. Total ' + fmt(price.total) + ' incl. taxes</small></div>' +
        '<button class="btn primary small" data-book="' + esc(h.id) + '|' + esc(room.id) + '"' + (canBook ? '' : ' disabled') + '>Book demo</button></div></div>';
    }).join('') + '</div>';
  $('detailModal').hidden = false;
  Array.prototype.forEach.call(document.querySelectorAll('[data-book]'), function (btn) {
    btn.addEventListener('click', function () {
      var parts = btn.getAttribute('data-book').split('|');
      startBooking(parts[0], parts[1]);
    });
  });
}

function startBooking(hotelId, roomId) {
  var h = state.hotels.filter(function (x) { return x.id === hotelId; })[0];
  if (!h) return;
  var room = h.rooms.filter(function (r) { return r.id === roomId; })[0];
  var p = searchParams(), nights = nightsBetween(p.checkin, p.checkout);
  var price = priceBreakdown(room.price, nights, p.roomsCount);
  pendingBooking = { hotel: h, room: room, params: p, price: price };
  $('bookingSummary').innerHTML = '<div class="summary-box"><b>' + esc(h.name) + '</b> - ' + esc(room.name) + '<br>' +
    esc(h.area) + ', ' + esc(h.city) + '<br>' + prettyDate(p.checkin) + ' to ' + prettyDate(p.checkout) +
    ' (' + nights + ' nights, ' + p.roomsCount + ' room(s), ' + (p.adults + p.children) + ' guests)<br>' +
    fmt(room.price) + ' x ' + nights + ' nights x ' + p.roomsCount + ' room(s) = ' + fmt(price.subtotal) + '<br>' +
    'Taxes (12% GST, demo) = ' + fmt(price.taxes) +
    '<div class="total">Demo total: ' + fmt(price.total) + ' - nothing will be charged</div></div>';
  $('bookingError').textContent = '';
  $('detailModal').hidden = true;
  $('bookingModal').hidden = false;
}

function createBooking(guest) {
  if (!pendingBooking) return { error: 'No room selected.' };
  var h = pendingBooking.hotel, room = pendingBooking.room, p = pendingBooking.params, price = pendingBooking.price;
  if (roomsLeft(h, room, p.checkin, p.checkout) < p.roomsCount) return { error: 'That room just sold out for these dates (demo). Pick another room.' };
  var booking = {
    id: uid('DEMO-HBK'), hotelId: h.id, hotelName: h.name, city: h.city, roomId: room.id, roomName: room.name,
    checkin: p.checkin, checkout: p.checkout, nights: price.nights, adults: p.adults, children: p.children, roomsCount: p.roomsCount,
    guestName: guest.name, mobile: guest.mobile, email: guest.email, requests: guest.requests,
    nightly: room.price, subtotal: price.subtotal, taxes: price.taxes, total: price.total,
    status: 'confirmed', createdAt: todayISO(0)
  };
  state.bookings.unshift(booking);
  saveState();
  return { booking: booking };
}

function renderBookings() {
  var filter = $('bookingFilter').value;
  var list = state.bookings.filter(function (b) { return filter === 'all' || b.status === filter; });
  $('bookingCount').textContent = state.bookings.filter(function (b) { return b.status === 'confirmed'; }).length;
  $('noBookings').hidden = list.length !== 0;
  $('bookingList').innerHTML = list.map(function (b) {
    return '<article class="booking-card ' + esc(b.status) + '"><div>' +
      '<span class="status ' + esc(b.status) + '">' + esc(b.status) + ' (demo)</span>' +
      '<h3>' + esc(b.hotelName) + ' - ' + esc(b.roomName) + '</h3>' +
      '<p class="meta">' + esc(b.city) + ' - ' + prettyDate(b.checkin) + ' to ' + prettyDate(b.checkout) + ' (' + b.nights + ' nights)<br>' +
      'Guest: ' + esc(b.guestName) + ' - Mobile: ' + esc(b.mobile) + (b.email ? ' - ' + esc(b.email) : '') + '<br>' +
      b.adults + ' adults, ' + b.children + ' children, ' + b.roomsCount + ' room(s) - Booking ID: ' + esc(b.id) +
      (b.requests ? '<br>Requests: ' + esc(b.requests) : '') + '</p></div>' +
      '<div><div class="price">' + fmt(b.total) + '<small>demo total incl. ' + fmt(b.taxes) + ' taxes</small></div>' +
      (b.status === 'confirmed' ? '<button class="btn ghost small" data-cancel="' + esc(b.id) + '">Cancel booking</button>' : '') +
      '</div></article>';
  }).join('');
  Array.prototype.forEach.call(document.querySelectorAll('[data-cancel]'), function (btn) {
    btn.addEventListener('click', function () {
      var b = state.bookings.filter(function (x) { return x.id === btn.getAttribute('data-cancel'); })[0];
      if (b && b.status === 'confirmed') {
        b.status = 'cancelled'; saveState(); renderAll();
        toast('Demo booking cancelled. The room is free again for those dates.');
      }
    });
  });
}

function renderManage() {
  $('manageList').innerHTML = state.hotels.map(function (h) {
    return '<div class="manage-item"><div><b>' + esc(h.name) + '</b><span>' + esc(h.area) + ', ' + esc(h.city) + ' - ' + fmt(h.basePrice) + '/night - rating ' + h.rating.toFixed(1) + (h.custom ? ' - added by you' : ' - sample') + '</span></div>' +
      '<div class="row-actions"><button class="btn ghost small" data-edit="' + esc(h.id) + '">Edit</button>' +
      '<button class="btn ghost small" data-delete="' + esc(h.id) + '">Delete</button></div></div>';
  }).join('');
  Array.prototype.forEach.call(document.querySelectorAll('[data-edit]'), function (btn) {
    btn.addEventListener('click', function () { editHotel(btn.getAttribute('data-edit')); });
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-delete]'), function (btn) {
    btn.addEventListener('click', function () { deleteHotel(btn.getAttribute('data-delete')); });
  });
}
function editHotel(id) {
  var h = state.hotels.filter(function (x) { return x.id === id; })[0];
  if (!h) return;
  $('editHotelId').value = h.id; $('hName').value = h.name; $('hCity').value = h.city; $('hArea').value = h.area;
  $('hRating').value = h.rating; $('hPrice').value = h.basePrice; $('hAmenities').value = h.amenities.join(', ');
  $('hDesc').value = h.desc; $('hotelFormTitle').textContent = 'Edit property';
  $('hotelSaveBtn').textContent = 'Save changes'; $('hotelCancelEdit').hidden = false;
  $('hotelFormError').textContent = '';
}
function resetHotelForm() {
  $('hotelForm').reset(); $('editHotelId').value = ''; $('hRating').value = '4.2'; $('hPrice').value = '2499';
  $('hotelFormTitle').textContent = 'Add a sample property'; $('hotelSaveBtn').textContent = 'Add property';
  $('hotelCancelEdit').hidden = true; $('hotelFormError').textContent = '';
}
function deleteHotel(id) {
  var active = state.bookings.some(function (b) { return b.hotelId === id && b.status === 'confirmed'; });
  if (active) { toast('Cannot delete: this property has a confirmed demo booking. Cancel it first.'); return; }
  state.hotels = state.hotels.filter(function (h) { return h.id !== id; });
  saveState(); renderAll(); toast('Property deleted from demo data.');
}
function saveHotelFromForm() {
  var name = $('hName').value.trim(), city = $('hCity').value.trim(), area = $('hArea').value.trim();
  var rating = parseFloat($('hRating').value), price = parseInt($('hPrice').value, 10);
  var amenities = $('hAmenities').value.split(',').map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 8);
  var desc = $('hDesc').value.trim();
  if (name.length < 3) return 'Property name needs at least 3 characters.';
  if (city.length < 2) return 'Enter a city.';
  if (!area) return 'Enter an area.';
  if (!(rating >= 1 && rating <= 5)) return 'Rating must be between 1 and 5.';
  if (!(price >= 300 && price <= 100000)) return 'Base price must be between Rs. 300 and Rs. 1,00,000.';
  if (!amenities.length) amenities = ['Wi-Fi'];
  if (!desc) desc = 'Sample property added in demo mode.';
  var editId = $('editHotelId').value;
  if (editId) {
    var h = state.hotels.filter(function (x) { return x.id === editId; })[0];
    if (!h) return 'That property no longer exists.';
    h.name = name; h.city = city; h.area = area; h.rating = Math.round(rating * 10) / 10;
    h.basePrice = price; h.amenities = amenities; h.desc = desc; h.rooms = rooms(price);
    toast('Property updated (demo).');
  } else {
    state.hotels.unshift({
      id: uid('H'), name: name, city: city, area: area, rating: Math.round(rating * 10) / 10,
      reviews: 0, basePrice: price, amenities: amenities, desc: desc, color: '#14524e', custom: true, rooms: rooms(price)
    });
    toast('Sample property added. Find it in Search stays.');
  }
  saveState(); resetHotelForm(); renderAll();
  return '';
}

function renderStats() {
  var confirmed = state.bookings.filter(function (b) { return b.status === 'confirmed'; });
  var cancelled = state.bookings.length - confirmed.length;
  var revenue = confirmed.reduce(function (s, b) { return s + b.total; }, 0);
  var roomNights = confirmed.reduce(function (s, b) { return s + b.nights * b.roomsCount; }, 0);
  var avgRating = state.hotels.length ? state.hotels.reduce(function (s, h) { return s + h.rating; }, 0) / state.hotels.length : 0;
  var cities = {};
  state.hotels.forEach(function (h) { cities[h.city] = true; });
  var stats = [
    [state.hotels.length, 'Sample properties'],
    [Object.keys(cities).length, 'Cities covered'],
    [confirmed.length, 'Confirmed demo bookings'],
    [cancelled, 'Cancelled bookings'],
    [fmt(revenue), 'Demo booking value (not real money)'],
    [roomNights, 'Room-nights booked (demo)'],
    [avgRating.toFixed(2), 'Average sample rating']
  ];
  $('statGrid').innerHTML = stats.map(function (s) {
    return '<div class="stat"><b>' + esc(s[0]) + '</b><span>' + esc(s[1]) + '</span></div>';
  }).join('');
  var byCity = {};
  confirmed.forEach(function (b) { byCity[b.city] = (byCity[b.city] || 0) + 1; });
  var max = Math.max.apply(null, Object.keys(byCity).map(function (c) { return byCity[c]; }).concat([1]));
  $('cityBars').innerHTML = Object.keys(byCity).length ? Object.keys(byCity).sort().map(function (c) {
    return '<div class="bar-row"><span>' + esc(c) + '</span><div class="bar-track"><div class="bar-fill" style="width:' + Math.round(byCity[c] / max * 100) + '%"></div></div><b>' + byCity[c] + '</b></div>';
  }).join('') : '<p class="hint">No confirmed demo bookings yet.</p>';
}

function renderAll() { renderCities(); renderAmenities(); renderHotels(); renderBookings(); renderManage(); renderStats(); }

function switchView(name) {
  Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (t) {
    t.classList.toggle('active', t.getAttribute('data-view') === name);
  });
  Array.prototype.forEach.call(document.querySelectorAll('.view'), function (v) {
    v.classList.toggle('active', v.id === 'view-' + name);
  });
}

function init() {
  $('checkin').value = todayISO(7);
  $('checkout').value = todayISO(9);
  $('checkin').min = todayISO(0);
  $('checkout').min = todayISO(1);
  Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (t) {
    t.addEventListener('click', function () { switchView(t.getAttribute('data-view')); });
  });
  $('searchForm').addEventListener('submit', function (e) { e.preventDefault(); renderHotels(); });
  ['q', 'cityFilter', 'checkin', 'checkout', 'adults', 'children', 'roomsWanted', 'maxPrice', 'minRating', 'sortBy'].forEach(function (id) {
    $(id).addEventListener('change', renderHotels);
    $(id).addEventListener('input', renderHotels);
  });
  $('clearSearch').addEventListener('click', function () {
    $('q').value = ''; $('cityFilter').value = ''; $('maxPrice').value = ''; $('minRating').value = '0';
    $('sortBy').value = 'recommended'; $('adults').value = '2'; $('children').value = '0'; $('roomsWanted').value = '1';
    $('checkin').value = todayISO(7); $('checkout').value = todayISO(9);
    selectedAmenities = {}; renderAmenities(); renderHotels();
  });
  $('bookingFilter').addEventListener('change', renderBookings);
  $('hotelForm').addEventListener('submit', function (e) {
    e.preventDefault();
    $('hotelFormError').textContent = saveHotelFromForm();
  });
  $('hotelCancelEdit').addEventListener('click', resetHotelForm);
  $('bookingForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('gName').value.trim(), mobile = $('gMobile').value.trim(), email = $('gEmail').value.trim();
    var err = '';
    if (name.length < 3) err = 'Enter the guest full name (at least 3 characters).';
    else if (!validMobile(mobile)) err = 'Enter a valid 10-digit Indian mobile number starting with 6, 7, 8 or 9.';
    else if (email && !validEmail(email)) err = 'That email does not look valid. Fix it or leave it blank.';
    else if (!$('gAgree').checked) err = 'Please confirm you understand this is a demo booking.';
    $('bookingError').textContent = err;
    if (err) return;
    var result = createBooking({ name: name, mobile: mobile, email: email, requests: $('gRequests').value.trim() });
    if (result.error) { $('bookingError').textContent = result.error; return; }
    $('bookingModal').hidden = true;
    $('bookingForm').reset();
    renderAll(); switchView('bookings');
    toast('Demo booking confirmed: ' + result.booking.id + '. No real booking was made and nothing was charged.');
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-close]'), function (btn) {
    btn.addEventListener('click', function () { $(btn.getAttribute('data-close')).hidden = true; });
  });
  $('resetDemo').addEventListener('click', function () {
    state = defaultState(); selectedAmenities = {}; pendingBooking = null;
    saveState(); renderAll(); toast('Demo data reset to sample hotels and bookings.');
  });
  renderAll();
}

window.__app186 = {
  getState: function () { return state; },
  nightsBetween: nightsBetween, priceBreakdown: priceBreakdown, roomsLeft: roomsLeft,
  validateDates: validateDates, validMobile: validMobile, validEmail: validEmail,
  filteredHotels: filteredHotels, createBooking: createBooking, startBooking: startBooking,
  saveHotelFromForm: saveHotelFromForm, deleteHotel: deleteHotel, esc: esc, todayISO: todayISO,
  setPending: function (p) { pendingBooking = p; }
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
