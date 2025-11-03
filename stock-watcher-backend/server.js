import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import mongoSanitize from 'express-mongo-sanitize';
import connectDB from './config/db.js';
import stockRoutes from './routes/stockRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';
import Stock from './models/Stock.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

connectDB();

app.use(helmet());

app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(mongoSanitize());

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 3000,
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/', limiter);

app.use('/api/stocks', stockRoutes);

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
  });
});

app.use(errorHandler);

setInterval(async () => {
  try {
    const stocks = await Stock.find();

    for (const stock of stocks) {
      const currentPrice = stock.price;
      const changePercent = (Math.random() - 0.5) * 0.1;
      const newPrice = Math.max(0.01, parseFloat((currentPrice * (1 + changePercent)).toFixed(2)));
      
      stock.previousPrice = currentPrice;
      stock.price = newPrice;
      await stock.save();
    }

    console.log(`Prices updated for ${stocks.length} stocks`);
  } catch (error) {
    console.error('Error updating prices:', error);
  }
}, 1000);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log('Price updates will occur every 1 second');
});

