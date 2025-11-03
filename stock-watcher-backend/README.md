# Stock Watcher Backend

A secure Node.js + Express.js backend API for managing stock watchlists with MongoDB.

## Features

- RESTful API endpoints for stock management
- MongoDB integration with Mongoose
- Security middleware (Helmet, rate limiting, mongo sanitization)
- Input validation (1-5 uppercase letters only)
- Duplicate prevention
- Error handling middleware
- CORS enabled for frontend integration

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Variables

Create a `.env` file in the root directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

### 3. Run the Server

Development:
```bash
npm run dev
```

Production:
```bash
npm start
```

## API Endpoints

### POST `/api/stocks`
Add a stock to the watchlist

Request Body:
```json
{
  "name": "AAPL"
}
```

Response:
```json
{
  "success": true,
  "message": "Stock added successfully",
  "data": {
    "_id": "...",
    "name": "AAPL",
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

### GET `/api/stocks`
Get all stocks in the watchlist

Response:
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "_id": "...",
      "name": "AAPL",
      "createdAt": "...",
      "updatedAt": "..."
    }
  ]
}
```

### DELETE `/api/stocks/:name`
Remove a stock from the watchlist

Response:
```json
{
  "success": true,
  "message": "Stock removed successfully",
  "data": {
    "_id": "...",
    "name": "AAPL"
  }
}
```

## Validation Rules

- Stock name must be 1-5 uppercase letters only (Regex: `/^[A-Z]{1,5}$/`)
- Duplicate stocks are prevented
- All names are automatically converted to uppercase

## Security Features

- Helmet for security headers
- Rate limiting (100 requests per 15 minutes)
- MongoDB injection prevention
- CORS configuration
- Environment variable security

## Deployment

### Docker

Build and run:
```bash
docker build -t stock-watcher-backend .
docker run -p 5000:5000 --env-file .env stock-watcher-backend
```

### Render

Use the included `render.yaml` for automatic deployment on Render.com

## Project Structure

```
stock-watcher-backend/
├── config/
│   └── db.js                 # MongoDB connection
├── controllers/
│   └── stockController.js    # Business logic
├── models/
│   └── Stock.js              # Mongoose model
├── routes/
│   └── stockRoutes.js        # API routes
├── middleware/
│   └── errorHandler.js       # Error handling
├── server.js                 # Express server
├── package.json
├── Dockerfile
├── render.yaml
└── README.md
```

