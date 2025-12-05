const { sendError, ERRORS, serverError } = require('../utils/errors');

const errorHandler = (err, req, res, next) => {
    console.error('Глобальная ошибка:', {
        name: err.name,
        message: err.message,
        stack: err.stack,
        url: req.originalUrl,
        method: req.method,
        timestamp: new Date().toISOString()
    });
    
    if (err.statusCode) {
        return res.status(err.statusCode).json({
            success: false,
            error: {
                code: err.statusCode,
                message: err.message,
                type: err.type || 'UNKNOWN_ERROR',
                timestamp: new Date().toISOString(),
                ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
            }
        });
    }
    
    if (err.name === 'ValidationError' || err.name === 'ValidatorError') {
        return sendError(res, ERRORS.VALIDATION, {
            customMessage: 'Ошибка валидации данных',
            details: err.errors || err.message,
            stack: err.stack,
            req: req
        });
    }
    
    if (err.name === 'CastError' && err.kind === 'ObjectId') {
        return sendError(res, ERRORS.VALIDATION, {
            customMessage: 'Некорректный формат ID',
            details: `Значение '${err.value}' не является валидным ID`,
            stack: err.stack,
            req: req
        });
    }
    
    if (err.code === 11000) { 
        return sendError(res, ERRORS.VALIDATION, {
            customMessage: 'Конфликт уникальных данных',
            details: 'Запись с такими данными уже существует',
            stack: err.stack,
            req: req
        });
    }
    
    serverError(res, err, req);
};

module.exports = errorHandler;