# #186 Hotel Booking System - Advanced

A hotel search and demo-booking app that runs fully offline in the browser.
Part of the 280-project roadmap (152 projects, then 48 Advanced #153-200,
50 Cybersecurity, 30 AI).

**Built by MITHAIGHAR TOUFIQ**

## Honest label

This is a **demo**. All hotels, rooms, prices, ratings and reviews are sample
data invented for this project. No real booking is made, no payment is taken,
and nothing is charged. The UI says this in the top strip, the booking form
and the confirmation message. All data lives in one browser's localStorage.

## How to run

Double-click `index.html`. No server, no build step, no internet needed.
Files: `index.html` + `style.css` + `script.js` + this `README.md`.
Zero external assets: no CDN, no web fonts, no images, no APIs. Hotel visuals
are inline SVG illustrations.

## Features

- **Search** - 12 seeded sample properties across Indian cities (Bengaluru,
  Goa, Jaipur, Mumbai, New Delhi, Hyderabad, Chennai, Kochi, Udaipur,
  Dehradun, Kolkata, Anantapur). Free-text search, city filter, max price,
  minimum rating, amenity chips (Wi-Fi, Pool, Breakfast, Gym, Parking,
  Restaurant) and sorting (recommended, price, rating, name).
- **Dates and guests** - check-in/check-out with real nights math, past-date
  and reversed-date validation, 30-night demo cap, adults/children/rooms.
- **Rooms** - Standard, Deluxe and Family Suite per property with capacity,
  beds, size, breakfast and cancellation note. Rooms that are too small for
  the guest count or sold out for the dates cannot be booked.
- **Availability** - simulated from demo bookings: overlapping confirmed
  bookings reduce the rooms left for those dates; cancelling frees them.
- **Price math** - nightly price x nights x rooms, plus 12% GST (demo),
  shown as a full breakdown before confirming. Money in INR with Indian
  number formatting.
- **Demo booking** - guest name, 10-digit Indian mobile validation (starts
  6-9), optional email validation, special requests, and a required
  "this is a demo" confirmation checkbox.
- **My bookings** - list with status filter, full details, cancel action.
  One sample confirmed booking is seeded so availability is visible at once.
- **Manage properties (CRUD)** - add, edit and delete sample properties with
  validation. A property with a confirmed booking cannot be deleted.
- **Dashboard** - property/city counts, confirmed and cancelled bookings,
  demo booking value, room-nights, average rating, bookings-by-city bars,
  and a reset-demo-data button.
- **Safety** - all user text is HTML-escaped before display (XSS-safe),
  localStorage access is guarded with try/catch so the app still runs from
  file:// or in private mode (in-memory fallback).

## Architecture

Plain HTML/CSS/JavaScript, no framework. `script.js` holds the seed data,
state load/save, search/filter/sort, availability and price math, rendering
for the four views (Search, My bookings, Manage, Dashboard) and the two
modals (room detail, booking form). State is one object
`{ hotels, bookings }` persisted under one localStorage key.

## Honest limits

- Sample data only: hotels, prices, ratings, reviews and availability are
  invented; they do not describe real properties.
- No real booking, payment, email, SMS or hotel confirmation exists.
- GST is a flat 12% demo figure, not a tax calculation for a real stay.
- Data is per-browser localStorage: clearing site data erases bookings and
  added properties; nothing syncs between devices.
- Availability is simulated from demo bookings in the same browser only.
