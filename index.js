const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

// Middleware
const logger = require('./middleware/logger');
const validateQueryParams = require('./middleware/validateQueryParams');
const notFoundHandler = require('./middleware/notFoundHandler');
const errorHandler = require('./middleware/errorHandler');

// Routes
const paintingRoutes = require('./routes/paintingRoutes');
const galleryRoutes = require('./routes/galleryRoutes');

// Утилиты
const { ERRORS } = require('./utils/errors');

const app = express();
const PORT = process.env.PORT || 5000;

// Определяем окружение
const isDevelopment = process.env.NODE_ENV === 'development';
const isProduction = process.env.NODE_ENV === 'production';

// Настройка CORS с учетом окружения
const corsOptions = {
    origin: isDevelopment
        ? ['http://localhost:3000', 'http://localhost:5173', 'http://localhost:8080']
        : process.env.ALLOWED_ORIGINS?.split(',') || '*',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
    exposedHeaders: ['X-Request-ID', 'X-Response-Time', 'X-Powered-By'],
    maxAge: 86400 // 24 часа
};

// Middleware
app.use(cors(corsOptions));
app.use(express.json({ 
    limit: '10mb',
    verify: (req, res, buf) => {
        try {
            JSON.parse(buf);
        } catch (e) {
            throw {
                type: ERRORS.VALIDATION,
                message: 'Неверный формат JSON в теле запроса',
                statusCode: 400
            };
        }
    }
}));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

if (isDevelopment) {
    app.use(logger);
    console.log('🔧 Режим разработки активирован');
} else if (isProduction) {
    app.use((req, res, next) => {
        const start = Date.now();
        res.on('finish', () => {
            const duration = Date.now() - start;
            if (res.statusCode >= 400) {
                console.error(`🚨 [${req.method}] ${req.originalUrl} - ${res.statusCode} (${duration}ms)`);
            } else if (res.statusCode >= 300) {
                console.warn(`⚠️ [${req.method}] ${req.originalUrl} - ${res.statusCode} (${duration}ms)`);
            }
        });
        next();
    });
}

app.use((req, res, next) => {
    req.id = Math.random().toString(36).substr(2, 9);
    res.setHeader('X-Request-ID', req.id);
    next();
});

const frontendPath = path.join(__dirname, 'picture-gallery-frontend');
if (fs.existsSync(frontendPath)) {
    app.use(express.static(frontendPath));
    console.log('🌐 Статические файлы фронтенда подключены');
}


// Health check endpoint с расширенной информацией
app.get('/api/health', (req, res) => {
    const health = {
        status: 'healthy',
        server: {
            uptime: process.uptime(),
            memory: process.memoryUsage(),
            pid: process.pid,
            platform: process.platform,
            nodeVersion: process.version
        },
        application: {
            name: 'Picture Gallery API',
            version: '1.0.0',
            environment: process.env.NODE_ENV || 'development',
            timestamp: new Date().toISOString(),
            requestId: req.id
        },
        features: {
            errorHandling: 'enabled',
            validation: 'enabled',
            pagination: 'enabled',
            filtering: 'enabled',
            sorting: 'enabled',
            search: 'enabled'
        },
        endpoints: {
            paintings: {
                all: 'GET /api/paintings',
                byId: 'GET /api/paintings/:id',
                featured: 'GET /api/paintings/featured',
                byArtist: 'GET /api/paintings/artist/:artist',
                byGenre: 'GET /api/paintings/genre/:genre',
                stats: 'GET /api/paintings/stats',
                priceStats: 'GET /api/paintings/stats/prices'
            },
            gallery: {
                info: 'GET /api/gallery/info',
                stats: 'GET /api/gallery/stats'
            },
            system: {
                health: 'GET /api/health',
                errorsDemo: 'GET /api/errors/demo',
                documentation: 'GET /'
            }
        },
        limits: {
            maxLimit: 100,
            priceRanges: ['free', 'paid'],
            sortFields: ['id', 'title', 'artist', 'year', 'price', 'dimensions.area', 'dimensions.width', 'dimensions.height', 'genre.count'],
            sortOrders: ['asc', 'desc']
        }
    };

    // Проверяем доступность данных
    try {
        const paintings = require('./data/paintingsData');
        health.data = {
            totalPaintings: paintings.length,
            lastUpdated: new Date().toISOString()
        };
    } catch (error) {
        health.data = {
            error: 'Данные недоступны',
            details: error.message
        };
    }

    res.json({
        success: true,
        data: health
    });
});

app.get('/api/errors/demo', (req, res) => {
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    
    res.json({
        success: true,
        message: 'Демо-эндпоинты для тестирования обработки ошибок',
        description: 'Используйте эти эндпоинты для проверки разных типов ошибок',
        endpoints: {
            validation: {
                url: `${baseUrl}/api/errors/demo/validation`,
                description: 'Ошибка валидации (400)',
                example: 'GET /api/errors/demo/validation'
            },
            not_found: {
                url: `${baseUrl}/api/errors/demo/not-found`,
                description: 'Ресурс не найден (404)',
                example: 'GET /api/errors/demo/not-found'
            },
            server: {
                url: `${baseUrl}/api/errors/demo/server`,
                description: 'Серверная ошибка (500)',
                example: 'GET /api/errors/demo/server'
            },
            custom: {
                url: `${baseUrl}/api/errors/demo/custom`,
                description: 'Кастомная бизнес-ошибка',
                example: 'GET /api/errors/demo/custom'
            },
            unauthorized: {
                url: `${baseUrl}/api/errors/demo/unauthorized`,
                description: 'Ошибка авторизации (401)',
                example: 'GET /api/errors/demo/unauthorized'
            },
            timeout: {
                url: `${baseUrl}/api/errors/demo/timeout`,
                description: 'Ошибка таймаута (408)',
                example: 'GET /api/errors/demo/timeout'
            }
        },
        testingTips: [
            'Проверьте разные статус-коды ошибок',
            'Обратите внимание на структуру ответа',
            'В режиме development отображается stack trace',
            'В production режиме детали ошибок скрыты'
        ]
    });
});

app.get('/api/errors/demo/:type', (req, res, next) => {
    const { type } = req.params;
    
    const demos = {
        'validation': () => {
            const error = new Error('Демо ошибка валидации: параметр "page" должен быть числом');
            error.statusCode = 400;
            error.type = ERRORS.VALIDATION;
            error.details = [
                { param: 'page', value: 'invalid', message: 'Параметр должен быть числом' },
                { param: 'limit', value: '999', message: 'Значение не должно превышать 100' }
            ];
            throw error;
        },
        'not-found': () => {
            const error = new Error('Демо ошибка 404: картина с ID 9999 не найдена');
            error.statusCode = 404;
            error.type = ERRORS.NOT_FOUND;
            error.details = { resource: 'painting', id: 9999 };
            throw error;
        },
        'server': () => {
            const error = new Error('Демо серверная ошибка: не удалось подключиться к базе данных');
            error.statusCode = 500;
            error.type = ERRORS.SERVER;
            throw error;
        },
        'custom': () => {
            const error = new Error('Кастомная бизнес-ошибка: галерея переполнена');
            error.statusCode = 422;
            error.type = 'GALLERY_FULL';
            error.details = { maxCapacity: 1000, current: 1050 };
            throw error;
        },
        'unauthorized': () => {
            const error = new Error('Демо ошибка авторизации: требуется аутентификация');
            error.statusCode = 401;
            error.type = 'AUTH_ERROR';
            throw error;
        },
        'timeout': () => {
            const error = new Error('Демо ошибка таймаута: запрос превысил время ожидания');
            error.statusCode = 408;
            error.type = 'TIMEOUT_ERROR';
            throw error;
        }
    };
    
    if (demos[type]) {
        demos[type]();
    } else {
        const error = new Error(`Демо-эндпоинт "${type}" не найден`);
        error.statusCode = 404;
        error.type = ERRORS.NOT_FOUND;
        error.details = { availableDemos: Object.keys(demos) };
        throw error;
    }
});

// Основные маршруты API с валидацией
app.use('/api/paintings', validateQueryParams, paintingRoutes);
app.use('/api/gallery', galleryRoutes);

// Базовый маршрут с документацией API
app.get('/', (req, res) => {
    const documentation = {
        application: 'Picture Gallery API',
        version: '1.0.0',
        description: 'REST API для управления галереей картин с полной обработкой ошибок',
        status: 'operational',
        timestamp: new Date().toISOString(),
        requestId: req.id,
        
        features: {
            errorHandling: {
                description: 'Централизованная система обработки ошибок',
                statusCodes: [400, 401, 403, 404, 422, 429, 500, 502, 503],
                features: [
                    'Структурированные ответы об ошибках',
                    'Разные сообщения для development/production',
                    'Полезные подсказки и suggestions',
                    'Логирование ошибок'
                ]
            },
            dataOperations: {
                filtering: 'Поддержка фильтров по жанру, художнику, году, цене',
                sorting: 'Сортировка по различным полям',
                pagination: 'Пагинация с навигационными ссылками',
                search: 'Полнотекстовый поиск'
            }
        },
        
        quickStart: {
            getPaintings: 'GET /api/paintings',
            getPaintingById: 'GET /api/paintings/1',
            getByGenre: 'GET /api/paintings/genre/портрет',
            getFeatured: 'GET /api/paintings/featured',
            getStats: 'GET /api/paintings/stats'
        },
        
        examples: {
            withFilters: '/api/paintings?genre=портрет&minPrice=1000&maxPrice=10000&sortBy=price&sortOrder=desc',
            withPagination: '/api/paintings?page=2&limit=5',
            withSearch: '/api/paintings?search=ван гог',
            multipleFilters: '/api/paintings?genre=пейзаж&minYear=1800&maxYear=1900&featured=true'
        },
        
        errorExamples: {
            validation: '/api/paintings?page=invalid',
            notFound: '/api/paintings/99999',
            demo: '/api/errors/demo'
        },
        
        systemEndpoints: {
            health: '/api/health',
            errorDemo: '/api/errors/demo',
            paintingRoutes: '/api/paintings',
            galleryRoutes: '/api/gallery'
        },
        
        responseFormat: {
            success: {
                example: {
                    success: true,
                    data: { /* данные */ },
                    pagination: { /* пагинация */ },
                    metadata: { /* метаданные */ }
                }
            },
            error: {
                example: {
                    success: false,
                    error: {
                        code: 404,
                        message: 'Ресурс не найден',
                        type: 'NOT_FOUND',
                        timestamp: '2024-01-01T00:00:00.000Z',
                        suggestion: 'Проверьте правильность ID'
                    }
                }
            }
        },
        
        links: {
            github: 'https://github.com/username/picture-gallery-api',
            documentation: '/api/health',
            postmanCollection: 'https://www.getpostman.com/collections/...',
            support: 'mailto:support@example.com'
        }
    };

    res.json(documentation);
});

// ==================== FRONTEND SERVING (ИСПРАВЛЕННЫЙ КОД) ====================

// ВАРИАНТ 1: Используем regex pattern вместо '*'
app.get(/^\/(?!api).*/, (req, res, next) => {
    // Этот маршрут сработает для всех путей, НЕ начинающихся с /api
    
    // Если есть фронтенд, отдаем его
    const indexPath = path.join(__dirname, 'picture-gallery-frontend', 'index.html');
    if (fs.existsSync(indexPath)) {
        return res.sendFile(indexPath);
    }
    
    // Иначе передаем в 404 handler
    next();
});

// ВАРИАНТ 2: Более простой вариант - удалить эту логику если фронтенда нет
// Если у вас нет папки picture-gallery-frontend, просто удалите этот маршрут

// ==================== ERROR HANDLING ====================

// Обработчик 404 ошибок (должен быть перед errorHandler)
app.use(notFoundHandler);

// Глобальный обработчик ошибок (должен быть последним)
app.use(errorHandler);

// ==================== SERVER STARTUP ====================

const server = app.listen(PORT, () => {
    const address = `http://localhost:${PORT}`;
    const divider = '='.repeat(60);
    
    console.log(`
${divider}
🎨 PICTURE GALLERY API v1.0.0
${divider}

📍 Сервер: ${address}
🌍 Окружение: ${process.env.NODE_ENV || 'development'}
🆔 PID: ${process.pid}
⏰ Время запуска: ${new Date().toLocaleString()}

📊 СИСТЕМНЫЕ ЭНДПОИНТЫ:
${divider}
  📋 Документация: ${address}/
  ❤️  Health Check: ${address}/api/health
  🧪 Тест ошибок: ${address}/api/errors/demo

🎨 API КАРТИН:
${divider}
  📄 Все картины: ${address}/api/paintings
  ⭐ Избранные: ${address}/api/paintings/featured
  📊 Статистика: ${address}/api/paintings/stats
  💰 Цены: ${address}/api/paintings/stats/prices
  👤 По художнику: ${address}/api/paintings/artist/ван гог
  🎭 По жанру: ${address}/api/paintings/genre/портрет

🏛️ ГАЛЕРЕЯ:
${divider}
  ℹ️  Информация: ${address}/api/gallery/info
  📈 Статистика: ${address}/api/gallery/stats

🛠️ ПРИМЕРЫ ЗАПРОСОВ:
${divider}
  🔍 Поиск: ${address}/api/paintings?search=солнце
  🎯 Фильтры: ${address}/api/paintings?genre=пейзаж&minYear=1800
  📄 Пагинация: ${address}/api/paintings?page=2&limit=5
  🔄 Сортировка: ${address}/api/paintings?sortBy=price&sortOrder=desc

🧪 ТЕСТИРОВАНИЕ ОШИБОК:
${divider}
  ❌ Валидация: ${address}/api/paintings?page=invalid
  ❌ Не найдено: ${address}/api/paintings/99999
  ❌ Все демо: ${address}/api/errors/demo

${divider}
🚀 Сервер успешно запущен!
${divider}
    `);
});

// ==================== GRACEFUL SHUTDOWN ====================

const gracefulShutdown = (signal) => {
    console.log(`\n🛑 Получен сигнал ${signal}, завершаем работу...`);
    
    server.close(() => {
        console.log('✅ HTTP сервер остановлен');
        
        console.log('👋 Приложение завершено корректно');
        process.exit(0);
    });
    
    // Принудительное завершение через 10 секунд
    setTimeout(() => {
        console.error('⏰ Принудительное завершение работы');
        process.exit(1);
    }, 10000);
};

// Обработка сигналов завершения
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Обработка необработанных исключений
process.on('unhandledRejection', (reason, promise) => {
    console.error('⚠️ Необработанный промис:', {
        reason: reason.message || reason,
        promise,
        timestamp: new Date().toISOString()
    });
});

process.on('uncaughtException', (error) => {
    console.error('💥 Непойманное исключение:', {
        name: error.name,
        message: error.message,
        stack: error.stack,
        timestamp: new Date().toISOString()
    });
    
    // В production завершаем процесс после логирования
    if (isProduction) {
        setTimeout(() => process.exit(1), 1000);
    }
});

module.exports = app;