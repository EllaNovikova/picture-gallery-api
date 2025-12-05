const express = require('express');
const router = express.Router();

// Временно: импортируем только базовые функции
const {
    getPaintings,
    getPaintingById,
    getFeaturedPaintings
} = require('../controllers/paintingController');

const validateQueryParams = require('../middleware/validateQueryParams');

// GET /api/paintings — все картины с фильтрацией и пагинацией
router.get('/', validateQueryParams, getPaintings);

// GET /api/paintings/featured — только featured картины
router.get('/featured', getFeaturedPaintings);

// Временно: упрощенная версия
router.get('/genre/:genre', (req, res) => {
    res.json({ message: 'Временный обработчик для /genre' });
});

// GET /api/paintings/:id — получение картины по ID
router.get('/:id', getPaintingById);

// Временно: упрощенная версия
router.get('/artist/:artist', (req, res) => {
    res.json({ message: 'Временный обработчик для /artist' });
});

module.exports = router;