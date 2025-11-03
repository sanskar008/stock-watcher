import express from 'express';
import { addStock, getStocks, deleteStock, updatePrices } from '../controllers/stockController.js';

const router = express.Router();

router.post('/', addStock);
router.get('/', getStocks);
router.delete('/:name', deleteStock);
router.post('/update-prices', updatePrices);

export default router;

