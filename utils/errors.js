const errorTypes = new Map();

errorTypes.set('VALIDATION_ERROR', {
    code: 400,
    message: 'Ошибка валидации данных',
    category: 'client'
});

errorTypes.set('NOT_FOUND', {
    code: 404,
    message: 'Ресурс не найден',
    category: 'client'
});

errorTypes.set('AUTH_ERROR', {
    code: 401,
    message: 'Ошибка авторизации',
    category: 'client'
});

errorTypes.set('FORBIDDEN', {
    code: 403,
    message: 'Доступ запрещен',
    category: 'client'
});

errorTypes.set('SERVER_ERROR', {
    code: 500,
    message: 'Внутренняя ошибка сервера',
    category: 'server'
});

errorTypes.set('DATABASE_ERROR', {
    code: 503,
    message: 'Ошибка базы данных',
    category: 'server'
});

errorTypes.set('RATE_LIMIT', {
    code: 429,
    message: 'Слишком много запросов',
    category: 'client'
});

const createError = (type, context = {}) => {
    const errorInfo = errorTypes.get(type);
    
    if (!errorInfo) {
        errorInfo = errorTypes.get('SERVER_ERROR');
    }
    
    return {
        success: false,
        error: {
            code: errorInfo.code,
            message: context.customMessage || errorInfo.message,
            type: type,
            category: errorInfo.category,
            timestamp: new Date().toISOString(),
            ...(context.details && { details: context.details }),
            ...(context.field && { field: context.field }),
            ...(context.suggestion && { suggestion: context.suggestion })
        }
    };
};

const sendError = (res, errorType, context = {}) => {
    const error = createError(errorType, context);
    
    if (process.env.NODE_ENV === 'development' && context.stack) {
        error.error.stack = context.stack;
    }
    
    if (errorTypes.get(errorType)?.category === 'server') {
        console.error('🚨 Серверная ошибка:', {
            type: errorType,
            message: error.error.message,
            url: context.req?.originalUrl,
            timestamp: error.error.timestamp
        });
    }
    
    res.status(error.error.code).json(error);
};

const validationError = (res, field, message) => {
    sendError(res, 'VALIDATION_ERROR', {
        customMessage: message,
        field: field,
        suggestion: `Проверьте правильность поля '${field}'`
    });
};

const notFoundError = (res, resource, id) => {
    sendError(res, 'NOT_FOUND', {
        customMessage: `${resource} с ID ${id} не найден`,
        details: { resource, id },
        suggestion: 'Проверьте существование ресурса'
    });
};

const serverError = (res, error, req = null) => {
    const context = {
        customMessage: process.env.NODE_ENV === 'development' 
            ? error.message 
            : 'Произошла внутренняя ошибка сервера',
        stack: error.stack,
        req: req
    };
    sendError(res, 'SERVER_ERROR', context);
};


module.exports = {
    errorTypes,
    createError,
    sendError,
    validationError,
    notFoundError,
    serverError,
    ERRORS: {
        VALIDATION: 'VALIDATION_ERROR',
        NOT_FOUND: 'NOT_FOUND',
        SERVER: 'SERVER_ERROR',
        AUTH: 'AUTH_ERROR',
        FORBIDDEN: 'FORBIDDEN',
        DATABASE: 'DATABASE_ERROR',
        RATE_LIMIT: 'RATE_LIMIT'
    }
};
