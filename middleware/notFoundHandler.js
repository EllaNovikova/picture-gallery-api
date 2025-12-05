const { sendError, ERRORS } = require('../utils/errors');

const notFoundHandler = (req, res) => {
    const urlParts = req.originalUrl.split('/');
    const lastPart = urlParts[urlParts.length - 1];
    
    let suggestion = null;
    
    if (req.originalUrl.includes('/api/paitings')) {
        suggestion = 'Возможно, вы имели в виду: /api/paintings';
    } else if (req.originalUrl.includes('/api/galery')) {
        suggestion = 'Возможно, вы имели в виду: /api/gallery';
    } else if (lastPart && !isNaN(lastPart)) {
        suggestion = `Проверьте, существует ли ресурс с ID ${lastPart}`;
    }
    
    sendError(res, ERRORS.NOT_FOUND, {
        customMessage: `Маршрут '${req.method} ${req.originalUrl}' не найден`,
        details: {
            method: req.method,
            url: req.originalUrl,
            timestamp: new Date().toISOString(),
            ip: req.ip
        },
        suggestion: suggestion,
        req: req
    });
};

module.exports = notFoundHandler;