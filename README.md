# 186-hotel-booking-system - Hotel Booking System

Real Node.js backend for hotels, room availability by date and booking with GST math. Express serves the frontend from `public/`
and a REST API backed by a JSON file store (`data.json`, auto-created with
seed data on first start). Sample seed data is demo data only; bookings made
through the API are stored locally in `data.json`, no real payment is taken.

Built by MITHAIGHAR TOUFIQ

## How to run

```bash
npm install
npm start
```

Then open http://localhost:3000 in your browser.
Set a different port with the `PORT` environment variable, for example
`PORT=4000 npm start`.

## API endpoints

- GET /health
- GET /api/hotels (filters: city, maxPrice, minRating, amenity, q; sort=price|rating)
- GET /api/hotels/:id
- POST /api/hotels
- PUT /api/hotels/:id
- DELETE /api/hotels/:id (409 if confirmed bookings exist)
- GET /api/hotels/:id/availability?checkIn=YYYY-MM-DD&checkOut=YYYY-MM-DD
- GET /api/bookings (filters: hotelId, status)
- GET /api/bookings/:id
- POST /api/bookings (roomId: std, dlx or suite; 409 when no units remain for the dates)
- DELETE /api/bookings/:id (cancels the booking)

Validation errors return HTTP 400, missing records return 404, and conflicts
(duplicate records, sold-out tiers, taken seats, fully booked rooms) return 409.

## Example requests

```bash
curl http://localhost:3000/api/hotels
curl -X POST http://localhost:3000/api/bookings -H "Content-Type: application/json" -d '{"hotelId":"H1","roomId":"std","checkIn":"2027-02-01","checkOut":"2027-02-03","guests":2,"customerName":"Toufiq","email":"toufiq@example.com"}'
```

## Notes

- Data is stored in `data.json` next to `server.js`. Delete that file to reset
  back to the seed data. It is listed in `.gitignore`, along with `node_modules`.
- The frontend in `public/` is the original project UI.
