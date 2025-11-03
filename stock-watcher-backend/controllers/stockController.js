import Stock from '../models/Stock.js';

export const addStock = async (req, res, next) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Stock name is required',
      });
    }

    const trimmedName = name.trim().toUpperCase();

    if (!/^[A-Z]{1,5}$/.test(trimmedName)) {
      return res.status(400).json({
        success: false,
        message: 'Stock name must be 1-5 uppercase letters only',
      });
    }

    const existingStock = await Stock.findOne({ name: trimmedName });

    if (existingStock) {
      return res.status(409).json({
        success: false,
        message: 'Stock already exists in watchlist',
      });
    }

    const initialPrice = parseFloat((Math.random() * 5000 + 100).toFixed(2));
    const stock = await Stock.create({ 
      name: trimmedName,
      price: initialPrice,
      previousPrice: initialPrice,
    });

    res.status(201).json({
      success: true,
      message: 'Stock added successfully',
      data: stock,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Stock already exists in watchlist',
      });
    }
    next(error);
  }
};

export const getStocks = async (req, res, next) => {
  try {
    const stocks = await Stock.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: stocks.length,
      data: stocks,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteStock = async (req, res, next) => {
  try {
    const { name } = req.params;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Stock name is required',
      });
    }

    const trimmedName = name.trim().toUpperCase();

    const stock = await Stock.findOneAndDelete({ name: trimmedName });

    if (!stock) {
      return res.status(404).json({
        success: false,
        message: 'Stock not found in watchlist',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Stock removed successfully',
      data: stock,
    });
  } catch (error) {
    next(error);
  }
};

export const updatePrices = async (req, res, next) => {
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

    const updatedStocks = await Stock.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: 'Prices updated successfully',
      data: updatedStocks,
    });
  } catch (error) {
    next(error);
  }
};

