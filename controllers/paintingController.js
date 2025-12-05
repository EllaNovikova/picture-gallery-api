const paintings = require('../data/paintingsData');
const { 
    sendError, 
    notFoundError, 
    serverError, 
    ERRORS 
} = require('../utils/errors');


const applySearch = (paintings, searchTerm) => {
    if (!searchTerm) return paintings;
    const searchLower = searchTerm.toLowerCase();
    return paintings.filter(painting => 
        painting.title.toLowerCase().includes(searchLower) || 
        painting.artist.toLowerCase().includes(searchLower) || 
        painting.description.toLowerCase().includes(searchLower)
    );
};

const applyFilters = (paintings, filters) => {
    let filtered = [...paintings];
    
    // Фильтрация по жанру
    if (filters.genre) {
        const genreTerm = filters.genre.toLowerCase();
        filtered = filtered.filter(painting => 
            painting.genre.some(g => g.toLowerCase().includes(genreTerm))
        );
    }
    
    // Фильтрация по художнику
    if (filters.artist) {
        const artistTerm = filters.artist.toLowerCase();
        filtered = filtered.filter(painting => 
            painting.artist.toLowerCase().includes(artistTerm)
        );
    }
    
    // Фильтрация по минимальному году
    if (filters.minYear) {
        const minYear = parseInt(filters.minYear);
        if (!isNaN(minYear)) {
            filtered = filtered.filter(painting => painting.year >= minYear);
        }
    }
    
    // Фильтрация по максимальному году
    if (filters.maxYear) {
        const maxYear = parseInt(filters.maxYear);
        if (!isNaN(maxYear)) {
            filtered = filtered.filter(painting => painting.year <= maxYear);
        }
    }
    
    // Фильтрация по минимальной цене
    if (filters.minPrice) {
        const minPrice = parseInt(filters.minPrice);
        if (!isNaN(minPrice)) {
            filtered = filtered.filter(painting => painting.price >= minPrice);
        }
    }
    
    // Фильтрация по максимальной цене
    if (filters.maxPrice) {
        const maxPrice = parseInt(filters.maxPrice);
        if (!isNaN(maxPrice)) {
            filtered = filtered.filter(painting => painting.price <= maxPrice);
        }
    }
    
    // Фильтрация по статусу featured
    if (filters.featured === 'true' || filters.featured === 'false') {
        const isFeatured = filters.featured === 'true';
        filtered = filtered.filter(painting => painting.isFeatured === isFeatured);
    }
    
    // Фильтрация по цене (бесплатные/платные)
    if (filters.priceType) {
        if (filters.priceType === 'free') {
            filtered = filtered.filter(painting => painting.price === 0);
        } else if (filters.priceType === 'paid') {
            filtered = filtered.filter(painting => painting.price > 0);
        }
    }
    
    return filtered;
};

const applySorting = (paintings, sortBy = 'id', sortOrder = 'asc') => {
    if (paintings.length === 0) return paintings;
    
    const sorted = [...paintings];
    const order = sortOrder.toLowerCase() === 'desc' ? -1 : 1;
    
    sorted.sort((a, b) => {
        let aValue, bValue;
        
        switch (sortBy) {
            case 'dimensions.area':
                aValue = a.dimensions.width * a.dimensions.height;
                bValue = b.dimensions.width * b.dimensions.height;
                break;
            case 'dimensions.width':
                aValue = a.dimensions.width;
                bValue = b.dimensions.width;
                break;
            case 'dimensions.height':
                aValue = a.dimensions.height;
                bValue = b.dimensions.height;
                break;
            case 'genre.count':
                aValue = a.genre.length;
                bValue = b.genre.length;
                break;
            default:
                aValue = a[sortBy] !== undefined ? a[sortBy] : a.id;
                bValue = b[sortBy] !== undefined ? b[sortBy] : b.id;
        }
        
        if (aValue < bValue) return -1 * order;
        if (aValue > bValue) return 1 * order;
        return 0;
    });
    
    return sorted;
};

const applyPagination = (paintings, page, limit) => {
    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.max(1, parseInt(limit) || 10);
    const startIndex = (pageNum - 1) * limitNum;
    const endIndex = startIndex + limitNum;
    
    const totalItems = paintings.length;
    const totalPages = Math.ceil(totalItems / limitNum);
    
    return {
        data: paintings.slice(startIndex, endIndex),
        pagination: {
            currentPage: pageNum,
            totalPages: totalPages,
            itemsPerPage: limitNum,
            totalItems: totalItems,
            hasNextPage: pageNum < totalPages,
            hasPrevPage: pageNum > 1,
            nextPage: pageNum < totalPages ? pageNum + 1 : null,
            prevPage: pageNum > 1 ? pageNum - 1 : null,
            startItem: totalItems > 0 ? startIndex + 1 : 0,
            endItem: Math.min(endIndex, totalItems)
        }
    };
};

const generateFilterMetadata = (paintings) => {
    const allPrices = paintings.map(p => p.price).filter(p => p > 0);
    
    return {
        genres: [...new Set(paintings.flatMap(p => p.genre))].sort(),
        artists: [...new Set(paintings.map(p => p.artist))].sort(),
        years: {
            min: paintings.length > 0 ? Math.min(...paintings.map(p => p.year)) : 0,
            max: paintings.length > 0 ? Math.max(...paintings.map(p => p.year)) : 0,
            available: [...new Set(paintings.map(p => p.year))].sort((a, b) => a - b)
        },
        prices: {
            min: allPrices.length > 0 ? Math.min(...allPrices) : 0,
            max: allPrices.length > 0 ? Math.max(...allPrices) : 0,
            ranges: [
                { label: "До 1 млн", min: 0, max: 1000000 },
                { label: "1-10 млн", min: 1000000, max: 10000000 },
                { label: "10-100 млн", min: 10000000, max: 100000000 },
                { label: "Более 100 млн", min: 100000000, max: Infinity }
            ]
        },
        featured: {
            count: paintings.filter(p => p.isFeatured).length,
            total: paintings.length
        },
        sortOptions: [
            { value: 'id', label: 'ID' },
            { value: 'title', label: 'Название' },
            { value: 'artist', label: 'Художник' },
            { value: 'year', label: 'Год создания' },
            { value: 'price', label: 'Цена' },
            { value: 'dimensions.area', label: 'Площадь картины' },
            { value: 'dimensions.width', label: 'Ширина' },
            { value: 'dimensions.height', label: 'Высота' },
            { value: 'genre.count', label: 'Количество жанров' }
        ],
        sortOrders: [
            { value: 'asc', label: 'По возрастанию' },
            { value: 'desc', label: 'По убыванию' }
        ]
    };
};


const getPaintings = (req, res) => {
    try {
        // Используем валидированные параметры или query
        const query = req.validatedQuery || req.query;
        
        const {
            page = 1,
            limit = 10,
            search,
            genre,
            artist,
            minYear,
            maxYear,
            minPrice,
            maxPrice,
            featured,
            priceType,
            sortBy = 'id',
            sortOrder = 'asc'
        } = query;

        // 1. Поиск по тексту
        let result = applySearch(paintings, search?.toLowerCase());

        // 2. Применение фильтров
        result = applyFilters(result, { 
            genre, 
            artist, 
            minYear, 
            maxYear, 
            minPrice, 
            maxPrice, 
            featured,
            priceType
        });

        // 3. Сортировка
        result = applySorting(result, sortBy, sortOrder);

        // 4. Пагинация
        const { data, pagination } = applyPagination(result, page, limit);

        // 5. Метаинформация о фильтрах
        const availableFilters = generateFilterMetadata(paintings);

        // Формируем расширенный ответ
        const response = {
            success: true,
            pagination: {
                ...pagination,
                links: {
                    self: req.originalUrl,
                    first: `${req.baseUrl}${req.path}?page=1&limit=${limit}`,
                    last: `${req.baseUrl}${req.path}?page=${pagination.totalPages}&limit=${limit}`,
                    next: pagination.hasNextPage 
                        ? `${req.baseUrl}${req.path}?page=${pagination.nextPage}&limit=${limit}`
                        : null,
                    prev: pagination.hasPrevPage 
                        ? `${req.baseUrl}${req.path}?page=${pagination.prevPage}&limit=${limit}`
                        : null
                }
            },
            filters: {
                applied: Object.keys(req.query).length > 0 ? req.query : null,
                available: availableFilters,
                resultCount: result.length
            },
            data,
            metadata: {
                timestamp: new Date().toISOString(),
                requestId: req.id || Math.random().toString(36).substr(2, 9),
                endpoint: `${req.method} ${req.originalUrl}`
            }
        };

        res.json(response);
    } catch (error) {
        console.error('❌ Ошибка в getPaintings:', error);
        serverError(res, error, req);
    }
};


const getFeaturedPaintings = (req, res) => {
    try {
        const featuredPaintings = paintings.filter(painting => painting.isFeatured);
        
        if (featuredPaintings.length === 0) {
            return sendError(res, ERRORS.NOT_FOUND, {
                customMessage: 'Нет избранных картин в коллекции',
                details: {
                    totalPaintings: paintings.length,
                    featuredCount: 0
                },
                suggestion: 'Добавьте картины в избранное через админ-панель'
            });
        }
        
        // Группируем по художникам для статистики
        const byArtist = {};
        featuredPaintings.forEach(painting => {
            byArtist[painting.artist] = (byArtist[painting.artist] || 0) + 1;
        });
        
        res.json({
            success: true,
            message: 'Избранные картины успешно получены',
            count: featuredPaintings.length,
            statistics: {
                byArtist: byArtist,
                totalValue: featuredPaintings.reduce((sum, p) => sum + p.price, 0),
                averagePrice: featuredPaintings.reduce((sum, p) => sum + p.price, 0) / featuredPaintings.length
            },
            data: featuredPaintings,
            _links: {
                self: req.originalUrl,
                allPaintings: '/api/paintings',
                byPrice: '/api/paintings?priceType=paid'
            }
        });
    } catch (error) {
        console.error('❌ Ошибка в getFeaturedPaintings:', error);
        serverError(res, error, req);
    }
};

// Получить картины по жанру
const getPaintingsByGenre = (req, res) => {
    try {
        const requestedGenre = req.params.genre.toLowerCase();
        
        // Получаем все доступные жанры
        const allGenres = [...new Set(paintings.flatMap(p => p.genre))];
        
        // Находим похожие жанры (для подсказок)
        const similarGenres = allGenres.filter(g => 
            g.toLowerCase().includes(requestedGenre) || 
            requestedGenre.includes(g.toLowerCase())
        );
        
        // Точное совпадение
        const exactMatch = paintings.filter(painting => 
            painting.genre.some(g => g.toLowerCase() === requestedGenre)
        );
        
        // Частичное совпадение
        const partialMatch = paintings.filter(painting => 
            painting.genre.some(g => g.toLowerCase().includes(requestedGenre))
        );
        
        if (exactMatch.length > 0) {
            const genreStats = {};
            exactMatch.forEach(painting => {
                painting.genre.forEach(g => {
                    if (g.toLowerCase() === requestedGenre) {
                        genreStats[g] = (genreStats[g] || 0) + 1;
                    }
                });
            });
            
            res.json({
                success: true,
                message: `Картины в жанре "${req.params.genre}" успешно получены`,
                count: exactMatch.length,
                genre: req.params.genre,
                matchType: 'exact',
                statistics: {
                    bySubgenre: genreStats,
                    priceRange: {
                        min: Math.min(...exactMatch.map(p => p.price)),
                        max: Math.max(...exactMatch.map(p => p.price)),
                        average: exactMatch.reduce((sum, p) => sum + p.price, 0) / exactMatch.length
                    }
                },
                data: exactMatch,
                relatedGenres: allGenres
                    .filter(g => g.toLowerCase() !== requestedGenre)
                    .slice(0, 5)
            });
        } else if (partialMatch.length > 0) {
            res.json({
                success: true,
                message: `Найдены картины с жанром, содержащим "${req.params.genre}"`,
                count: partialMatch.length,
                genre: req.params.genre,
                matchType: 'partial',
                data: partialMatch,
                suggestions: similarGenres.slice(0, 3)
            });
        } else {
            sendError(res, ERRORS.NOT_FOUND, {
                customMessage: `Картины в жанре "${req.params.genre}" не найдены`,
                details: {
                    requestedGenre: req.params.genre,
                    availableGenres: allGenres,
                    similarGenres: similarGenres
                },
                suggestion: similarGenres.length > 0 
                    ? `Возможно, вы имели в виду: ${similarGenres.join(', ')}`
                    : 'Проверьте список доступных жанров'
            });
        }
    } catch (error) {
        console.error('❌ Ошибка в getPaintingsByGenre:', error);
        serverError(res, error, req);
    }
};

// Получить картину по ID
const getPaintingById = (req, res) => {
    try {
        const paintingId = parseInt(req.params.id);
        
        if (isNaN(paintingId)) {
            return sendError(res, ERRORS.VALIDATION, {
                customMessage: 'ID картины должен быть числом',
                details: { providedId: req.params.id },
                suggestion: 'Используйте числовой ID, например: /api/paintings/1'
            });
        }
        
        const painting = paintings.find(p => p.id === paintingId);
        
        if (!painting) {
            return notFoundError(res, 'Картина', paintingId);
        }
    
        // Получаем соседние картины для навигации
        const paintingIndex = paintings.findIndex(p => p.id === paintingId);
        const prevPainting = paintingIndex > 0 ? paintings[paintingIndex - 1] : null;
        const nextPainting = paintingIndex < paintings.length - 1 ? paintings[paintingIndex + 1] : null;
        
        // Находим похожие картины
        const similarPaintings = paintings
            .filter(p => 
                p.id !== paintingId && 
                (p.artist === painting.artist || 
                 p.genre.some(g => painting.genre.includes(g)))
            )
            .slice(0, 3);

        res.json({
            success: true,
            data: painting,
            navigation: {
                previous: prevPainting ? {
                    id: prevPainting.id,
                    title: prevPainting.title,
                    url: `/api/paintings/${prevPainting.id}`
                } : null,
                next: nextPainting ? {
                    id: nextPainting.id,
                    title: nextPainting.title,
                    url: `/api/paintings/${nextPainting.id}`
                } : null,
                current: paintingIndex + 1,
                total: paintings.length
            },
            related: {
                byArtist: paintings
                    .filter(p => p.artist === painting.artist && p.id !== painting.id)
                    .slice(0, 3),
                byGenre: paintings
                    .filter(p => p.genre.some(g => painting.genre.includes(g)) && p.id !== painting.id)
                    .slice(0, 3),
                similar: similarPaintings
            },
            _links: {
                self: req.originalUrl,
                artist: `/api/artists/${encodeURIComponent(painting.artist)}`,
                genre: painting.genre.map(g => `/api/genre/${encodeURIComponent(g.toLowerCase())}`),
                allPaintings: '/api/paintings'
            }
        });
    } catch (error) {
        console.error('❌ Ошибка в getPaintingById:', error);
        serverError(res, error, req);
    }
};

// Получить картины по художнику
const getPaintingsByArtist = (req, res) => {
    try {
        const artistName = req.params.artist;
        
        if (!artistName || artistName.trim() === '') {
            return sendError(res, ERRORS.VALIDATION, {
                customMessage: 'Имя художника не может быть пустым',
                suggestion: 'Укажите имя художника для поиска'
            });
        }
        
        const allArtists = [...new Set(paintings.map(p => p.artist))];
        const similarArtists = allArtists.filter(a => 
            a.toLowerCase().includes(artistName.toLowerCase())
        );
        
        const result = paintings.filter(p => 
            p.artist.toLowerCase().includes(artistName.toLowerCase())
        );
        
        if (result.length === 0) {
            return sendError(res, ERRORS.NOT_FOUND, {
                customMessage: `Картины художника "${artistName}" не найдены`,
                details: {
                    requestedArtist: artistName,
                    availableArtists: allArtists,
                    similarArtists: similarArtists
                },
                suggestion: similarArtists.length > 0 
                    ? `Возможно, вы имели в виду: ${similarArtists.join(', ')}`
                    : 'Проверьте список доступных художников'
            });
        }
        
        // Группируем по жанрам
        const byGenre = {};
        result.forEach(painting => {
            painting.genre.forEach(g => {
                byGenre[g] = (byGenre[g] || 0) + 1;
            });
        });
        
        res.json({
            success: true,
            count: result.length,
            artist: result[0].artist, // Используем точное имя из найденных
            statistics: {
                totalPaintings: result.length,
                byGenre: byGenre,
                yearsActive: {
                    min: Math.min(...result.map(p => p.year)),
                    max: Math.max(...result.map(p => p.year)),
                    span: Math.max(...result.map(p => p.year)) - Math.min(...result.map(p => p.year))
                },
                totalValue: result.reduce((sum, p) => sum + p.price, 0)
            },
            data: result,
            similarArtists: allArtists
                .filter(a => 
                    a.toLowerCase() !== result[0].artist.toLowerCase() &&
                    a.toLowerCase().includes(artistName.toLowerCase())
                )
                .slice(0, 3)
        });
    } catch (error) {
        console.error('❌ Ошибка в getPaintingsByArtist:', error);
        serverError(res, error, req);
    }
};

// Получить статистику по ценам
const getPriceStats = (req, res) => {
    try {
        const prices = paintings.map(p => p.price).filter(p => p > 0);
        const freePaintings = paintings.filter(p => p.price === 0).length;
        
        // Группируем по ценовым диапазонам
        const priceRanges = [
            { label: "Бесплатно", min: 0, max: 0 },
            { label: "До 1 млн", min: 1, max: 1000000 },
            { label: "1-10 млн", min: 1000000, max: 10000000 },
            { label: "10-100 млн", min: 10000000, max: 100000000 },
            { label: "Более 100 млн", min: 100000000, max: Infinity }
        ];
        
        const byPriceRange = {};
        priceRanges.forEach(range => {
            byPriceRange[range.label] = paintings.filter(p => 
                p.price >= range.min && p.price <= range.max
            ).length;
        });
        
        // Самые дорогие картины
        const mostExpensive = paintings
            .filter(p => p.price > 0)
            .sort((a, b) => b.price - a.price)
            .slice(0, 5)
            .map(p => ({ 
                id: p.id, 
                title: p.title, 
                artist: p.artist, 
                price: p.price,
                priceFormatted: new Intl.NumberFormat('ru-RU', {
                    style: 'currency',
                    currency: 'RUB',
                    minimumFractionDigits: 0
                }).format(p.price)
            }));
        
        res.json({
            success: true,
            data: {
                summary: {
                    totalPaintings: paintings.length,
                    freePaintings: freePaintings,
                    paidPaintings: paintings.length - freePaintings,
                    freePercentage: ((freePaintings / paintings.length) * 100).toFixed(1) + '%',
                    paidPercentage: (((paintings.length - freePaintings) / paintings.length) * 100).toFixed(1) + '%'
                },
                prices: {
                    average: prices.length > 0 ? 
                        Math.round(prices.reduce((a, b) => a + b, 0) / prices.length) : 0,
                    min: prices.length > 0 ? Math.min(...prices) : 0,
                    max: prices.length > 0 ? Math.max(...prices) : 0,
                    median: prices.length > 0 ? 
                        prices.sort((a, b) => a - b)[Math.floor(prices.length / 2)] : 0
                },
                distribution: byPriceRange,
                highlights: {
                    mostExpensive: mostExpensive,
                    mostExpensiveByArtist: Object.entries(
                        paintings.reduce((acc, p) => {
                            if (!acc[p.artist] || p.price > acc[p.artist].price) {
                                acc[p.artist] = p;
                            }
                            return acc;
                        }, {})
                    ).map(([artist, painting]) => ({ artist, painting }))
                }
            },
            metadata: {
                generatedAt: new Date().toISOString(),
                currency: 'RUB',
                format: 'Russian rubles'
            }
        });
    } catch (error) {
        console.error('❌ Ошибка в getPriceStats:', error);
        serverError(res, error, req);
    }
};

// НОВЫЙ МЕТОД: Получить общую статистику
const getStats = (req, res) => {
    try {
        const stats = {
            overview: {
                totalPaintings: paintings.length,
                totalArtists: [...new Set(paintings.map(p => p.artist))].length,
                totalGenres: [...new Set(paintings.flatMap(p => p.genre))].length,
                featuredCount: paintings.filter(p => p.isFeatured).length,
                totalValue: paintings.reduce((sum, p) => sum + p.price, 0)
            },
            byArtist: Object.entries(
                paintings.reduce((acc, p) => {
                    acc[p.artist] = (acc[p.artist] || 0) + 1;
                    return acc;
                }, {})
            )
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10)
            .reduce((acc, [artist, count]) => {
                acc[artist] = count;
                return acc;
            }, {}),
            byGenre: Object.entries(
                paintings.reduce((acc, p) => {
                    p.genre.forEach(g => {
                        acc[g] = (acc[g] || 0) + 1;
                    });
                    return acc;
                }, {})
            )
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10),
            byYear: Object.entries(
                paintings.reduce((acc, p) => {
                    const decade = Math.floor(p.year / 10) * 10;
                    acc[`${decade}-${decade + 9}`] = (acc[`${decade}-${decade + 9}`] || 0) + 1;
                    return acc;
                }, {})
            )
            .sort((a, b) => a[0].localeCompare(b[0]))
        };

        res.json({
            success: true,
            data: stats,
            generatedAt: new Date().toISOString(),
            _links: {
                self: req.originalUrl,
                paintings: '/api/paintings',
                featured: '/api/paintings/featured',
                priceStats: '/api/paintings/stats/prices'
            }
        });
    } catch (error) {
        console.error('❌ Ошибка в getStats:', error);
        serverError(res, error, req);
    }
};

// Вспомогательные функции для galleryController
const getPaintingsCount = () => {
    return paintings.length;
};

const getAllArtists = () => {
    return [...new Set(paintings.map(p => p.artist))].sort();
};

const getAllGenres = () => {
    const allGenres = paintings.flatMap(p => p.genre);
    return [...new Set(allGenres)].sort();
};


module.exports = {
    getPaintings,
    getFeaturedPaintings,
    getPaintingsByGenre,
    getPaintingById,
    getPaintingsByArtist,
    getPriceStats,
    getStats, 
    getPaintingsCount,
    getAllArtists,
    getAllGenres,
    applySearch,
    applyFilters,
    applySorting,
    applyPagination
};