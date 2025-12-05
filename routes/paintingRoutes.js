const express = require('express');
const router = express.Router();

const {
    getPaintings,
    getPaintingById,
    getPaintingsByGenre,
    getFeaturedPaintings,
    getPaintingsByArtist,
    getPriceStats
} = require('../controllers/paintingController');

const validateQueryParams = require('../middleware/validateQueryParams');

// GET /api/paintings — все картины с фильтрацией и пагинацией
router.get('/', validateQueryParams, getPaintings);

// GET /api/paintings/featured — только featured картины
router.get('/featured', getFeaturedPaintings);

// GET /api/paintings/genre/:genre — фильтрация картин по жанру
router.get('/genre/:genre', getPaintingsByGenre);

// GET /api/paintings/artist/:artist — картины по художнику
router.get('/artist/:artist', getPaintingsByArtist);

// GET /api/paintings/stats/prices — статистика по ценам
router.get('/stats/prices', getPriceStats);

// GET /api/paintings/:id — получение картины по ID
router.get('/:id', getPaintingById);

module.exports = router;