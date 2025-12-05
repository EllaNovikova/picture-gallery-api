// Поиск по тексту в полях title, artist, description
const applySearch = (paintings, searchTerm) => {
    if (!searchTerm) return paintings;
    
    const searchLower = searchTerm.toLowerCase();
    return paintings.filter(painting => 
        painting.title.toLowerCase().includes(searchLower) || 
        painting.artist.toLowerCase().includes(searchLower) || 
        painting.description.toLowerCase().includes(searchLower)
    );
};

// Применение фильтров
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
        filtered = filtered.filter(painting => painting.year >= minYear);
    }
    
    // Фильтрация по максимальному году
    if (filters.maxYear) {
        const maxYear = parseInt(filters.maxYear);
        filtered = filtered.filter(painting => painting.year <= maxYear);
    }
    
    // Фильтрация по минимальной цене
    if (filters.minPrice) {
        const minPrice = parseInt(filters.minPrice);
        filtered = filtered.filter(painting => painting.price >= minPrice);
    }
    
    // Фильтрация по максимальной цене
    if (filters.maxPrice) {
        const maxPrice = parseInt(filters.maxPrice);
        filtered = filtered.filter(painting => painting.price <= maxPrice);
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

// Применение сортировки с поддержкой вложенных полей
const applySorting = (paintings, sortBy = 'id', sortOrder = 'asc') => {
    if (paintings.length === 0) return paintings;
    
    const sorted = [...paintings];
    const order = sortOrder.toLowerCase() === 'desc' ? -1 : 1;
    
    sorted.sort((a, b) => {
        let aValue, bValue;
        
        // Обработка вложенных полей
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
                // Проверяем, существует ли поле в объекте
                aValue = a[sortBy] !== undefined ? a[sortBy] : a.id;
                bValue = b[sortBy] !== undefined ? b[sortBy] : b.id;
        }
        
        // Сравнение значений
        if (aValue < bValue) return -1 * order;
        if (aValue > bValue) return 1 * order;
        return 0;
    });
    
    return sorted;
};

// Применение пагинации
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

// Генерация метаданных о фильтрах
const generateFilterMetadata = (paintings) => {
    const allPrices = paintings.map(p => p.price).filter(p => p > 0);
    
    return {
        genres: [...new Set(paintings.flatMap(p => p.genre))],
        artists: [...new Set(paintings.map(p => p.artist))],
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

module.exports = {
    applySearch,
    applyFilters,
    applySorting,
    applyPagination,
    generateFilterMetadata
};