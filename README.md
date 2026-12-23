# Event Booking API

A REST API built with Node.js, Express and MongoDB. It supports event creation, event listing and seat booking.

## Requirements
- Node.js 18+
- MongoDB Atlas or a MongoDB replica-set deployment (transactions are used for safe booking)

## Run locally
1. Clone this repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env` and set your MongoDB connection string:
   ```env
   PORT=5000
   MONGODB_URI=your_mongodb_connection_string
   ```
4. Start the API:
   ```bash
   npm run dev
   ```
5. API base URL: `http://localhost:5000`

## Endpoints

### Create an event
`POST /api/events`

JSON body:
```json
{
  "title": "Tech Conference",
  "date": "2027-02-15T10:00:00.000Z",
  "totalSeats": 100
}
```

### List events
`GET /api/events`

### Book one seat
`POST /api/events/:id/book`

JSON body:
```json
{
  "name": "Alex",
  "email": "alex@example.com"
}
```

## Booking rules
- Returns `404` when the event does not exist.
- Returns `409` when the event is full.
- A unique compound index prevents the same email booking the same event twice.
- A MongoDB transaction keeps seat updates and booking creation consistent.

## Important
Never commit `.env` or database credentials. The `.gitignore` file excludes `.env`. Create `.env` locally from `.env.example`.
