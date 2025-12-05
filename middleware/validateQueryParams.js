const { 
    sendError, 
    ERRORS,
    validationError 
} = require('../utils/errors');

const validateQueryParams = (req, res, next) => {
    const { 
        page, 
        limit, 
        minYear, 
        maxYear, 
        minPrice, 
        maxPrice,
        sortOrder,
        sortBy,
        search,
        genre,
        artist,
        featured,
        priceType
    } = req.query;

    const errorDetails = [];

    const validateNumber = (value, paramName, options = {}) => {
        const { min, max, integer = true, positive = false } = options;
        const num = Number(value);
        
        if (isNaN(num) || !isFinite(value)) {
            errorDetails.push({
                param: paramName,
                value: value,
                message: `Параметр '${paramName}' должен быть числом`,
                suggestion: `Используйте числовое значение для ${paramName}`
            });
            return false;
        }
        
        if (integer && !Number.isInteger(num)) {
            errorDetails.push({
                param: paramName,
                value: value,
                message: `Параметр '${paramName}' должен быть целым числом`,
                suggestion: 'Используйте целое число без десятичных знаков'
            });
            return false;
        }
        
        if (positive && num <= 0) {
            errorDetails.push({
                param: paramName,
                value: value,
                message: `Параметр '${paramName}' должен быть положительным числом`,
                suggestion: `Используйте значение больше 0 для ${paramName}`
            });
            return false;
        }
        
        if (min !== undefined && num < min) {
            errorDetails.push({
                param: paramName,
                value: value,
                message: `Параметр '${paramName}' не может быть меньше ${min}`,
                suggestion: `Используйте значение от ${min} до ${max || '∞'}`
            });
            return false;
        }
        
        if (max !== undefined && num > max) {
            errorDetails.push({
                param: paramName,
                value: value,
                message: `Параметр '${paramName}' не может быть больше ${max}`,
                suggestion: `Используйте значение от ${min || '0'} до ${max}`
            });
            return false;
        }
        
        return true;
    };

    if (page) {
        if (!validateNumber(page, 'page', { positive: true, integer: true })) {
        }
    }

    if (limit) {
        if (!validateNumber(limit, 'limit', { positive: true, integer: true, min: 1, max: 100 })) {
        }
    }

    if (minYear) {
        if (!validateNumber(minYear, 'minYear', { integer: true, min: 1000, max: 2100 })) {
        }
    }

    if (maxYear) {
        if (!validateNumber(maxYear, 'maxYear', { integer: true, min: 1000, max: 2100 })) {
        }
    }

    if (minPrice) {
        if (!validateNumber(minPrice, 'minPrice', { min: 0 })) {
        }
    }

    if (maxPrice) {
        if (!validateNumber(maxPrice, 'maxPrice', { min: 0 })) {
        }
    }

    if (sortOrder && !['asc', 'desc'].includes(sortOrder.toLowerCase())) {
        errorDetails.push({
            param: 'sortOrder',
            value: sortOrder,
            message: 'Параметр sortOrder должен быть "asc" или "desc"',
            suggestion: 'Используйте "asc" для возрастающей или "desc" для убывающей сортировки'
        });
    }

    const validSortFields = ['title', 'year', 'price', 'artist', 'createdAt'];
    if (sortBy && !validSortFields.includes(sortBy)) {
        errorDetails.push({
            param: 'sortBy',
            value: sortBy,
            message: `Недопустимое поле для сортировки: ${sortBy}`,
            suggestion: `Доступные поля для сортировки: ${validSortFields.join(', ')}`
        });
    }

    if (featured && !['true', 'false'].includes(featured)) {
        errorDetails.push({
            param: 'featured',
            value: featured,
            message: 'Параметр featured должен быть "true" или "false"',
            suggestion: 'Используйте "true" для избранных или "false" для обычных картин'
        });
    }

    if (priceType && !['free', 'paid'].includes(priceType)) {
        errorDetails.push({
            param: 'priceType',
            value: priceType,
            message: 'Параметр priceType должен быть "free" или "paid"',
            suggestion: 'Используйте "free" для бесплатных или "paid" для платных картин'
        });
    }

    // Проверка логики min/max
    if (minYear && maxYear) {
        const min = parseInt(minYear);
        const max = parseInt(maxYear);
        if (min > max) {
            errorDetails.push({
                params: ['minYear', 'maxYear'],
                values: [minYear, maxYear],
                message: 'minYear не может быть больше maxYear',
                suggestion: `Используйте minYear ≤ maxYear (например: minYear=${maxYear - 10}&maxYear=${maxYear})`
            });
        }
    }

    if (minPrice && maxPrice) {
        const min = parseFloat(minPrice);
        const max = parseFloat(maxPrice);
        if (min > max) {
            errorDetails.push({
                params: ['minPrice', 'maxPrice'],
                values: [minPrice, maxPrice],
                message: 'minPrice не может быть больше maxPrice',
                suggestion: `Используйте minPrice ≤ maxPrice (например: minPrice=${maxPrice - 100}&maxPrice=${maxPrice})`
            });
        }
    }

    if (search && search.length > 100) {
        errorDetails.push({
            param: 'search',
            value: `...${search.substring(0, 20)}...`,
            message: 'Поисковый запрос слишком длинный',
            suggestion: 'Используйте запрос короче 100 символов'
        });
    }

    if (genre && genre.length > 50) {
        errorDetails.push({
            param: 'genre',
            value: `...${genre.substring(0, 20)}...`,
            message: 'Название жанра слишком длинное',
            suggestion: 'Используйте название жанра короче 50 символов'
        });
    }

    if (artist && artist.length > 100) {
        errorDetails.push({
            param: 'artist',
            value: `...${artist.substring(0, 20)}...`,
            message: 'Имя художника слишком длинное',
            suggestion: 'Используйте имя художника короче 100 символов'
        });
    }

    if (errorDetails.length > 0) {
        return sendError(res, ERRORS.VALIDATION, {
            customMessage: 'Ошибка валидации параметров запроса',
            details: errorDetails,
            suggestion: 'Проверьте правильность всех передаваемых параметров',
            context: {
                url: req.originalUrl,
                method: req.method,
                timestamp: new Date().toISOString()
            }
        });
    }

    req.validatedQuery = {
        page: page ? parseInt(page) : 1,
        limit: limit ? parseInt(limit) : 10,
        minYear: minYear ? parseInt(minYear) : null,
        maxYear: maxYear ? parseInt(maxYear) : null,
        minPrice: minPrice ? parseFloat(minPrice) : null,
        maxPrice: maxPrice ? parseFloat(maxPrice) : null,
        
        sortOrder: sortOrder ? sortOrder.toLowerCase() : 'asc',
        sortBy: sortBy || 'title',
        search: search || null,
        genre: genre || null,
        artist: artist || null,
        
        featured: featured ? featured === 'true' : null,
        priceType: priceType || null,
        
        original: { ...req.query }
    };

    if (process.env.NODE_ENV === 'development' && Object.keys(req.query).length > 0) {
        console.log('✅ Валидация параметров запроса прошла успешно:', {
            url: req.originalUrl,
            validated: req.validatedQuery,
            timestamp: new Date().toISOString()
        });
    }

    next();
};

module.exports = validateQueryParams;