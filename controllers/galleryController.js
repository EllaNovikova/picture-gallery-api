const { getPaintingsCount, getAllArtists, getAllGenres } = require('./paintingController');

const getGalleryInfo = (req, res) => {
    try {
        const totalPaintings = getPaintingsCount();
        const artists = getAllArtists();
        const genres = getAllGenres();
        
        const galleryInfo = {
            name: "Картинная галерея",
            description: "Коллекция мировых шедевров живописи",
            totalPaintings: totalPaintings,
            totalArtists: artists.length,
            totalGenres: genres.length,
            established: 2025,
            contact: {
                email: "meow@meow.com",
                phone: "8-800-535-35-35"
            },
            features: [
                "Русская классика",
                "Зарубежные шедевры",
                "Исторические экспонаты",
                "Современное искусство"
            ]
        };
        
        res.json({
            success: true,
            data: galleryInfo
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Ошибка при получении информации о галерее',
            error: error.message
        });
    }
};

const getGalleryStats = (req, res) => {
    try {
        const totalPaintings = getPaintingsCount();
        const artists = getAllArtists();
        const genres = getAllGenres();
        
        const stats = {
            totalPaintings: totalPaintings,
            artistsCount: artists.length,
            genresCount: genres.length,
            featuredPaintings: 4, 
            artists: artists,
            genres: genres,
            message: `В галерее представлено ${totalPaintings} картин ${artists.length} художников в ${genres.length} жанрах`
        };
        
        res.json({
            success: true,
            data: stats
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Ошибка при получении статистики',
            error: error.message
        });
    }
};

module.exports = {
    getGalleryInfo,
    getGalleryStats
};