const paintings = [
    {
        id: 1,
        title: 'Девочка с персиками',
        artist: 'Валентин Серов',
        year: 1887,
        description: 'Портрет Веры Мамонтовой, дочери промышленника Саввы Мамонтова. Шедевр русского импрессионизма.',
        genre: ['Портрет', 'Импрессионизм'],
        medium: 'Масло, холст',
        dimensions: {
            width: 91,
            height: 85,
            unit: 'см'
        },
        price: 1500000,
        imageUrl: 'https://example.com/images/girl-with-peaches.jpg',
        isFeatured: true,
        createdAt: '01-12-2025'
    },
    {
        id: 2,
        title: 'Черный квадрат',
        artist: 'Казимир Малевич',
        year: 1915,
        description: 'Икона супрематизма и русского авангарда. Символ нового искусства XX века.',
        genre: ['Абстракция', 'Супрематизм'],
        medium: 'Масло, холст',
        dimensions: {
            width: 79.5,
            height: 79.5,
            unit: 'см'
        },
        price: 20000000,
        imageUrl: 'https://example.com/images/black-square.jpg',
        isFeatured: false,
        createdAt: '01-12-2025'
    },
    {
        id: 3,
        title: 'Бурлаки на Волге',
        artist: 'Илья Репин',
        year: 1873,
        description: 'Социальная драма, изображающая тяжелый труд бурлаков. Критика социальной несправедливости.',
        genre: ['Жанровая живопись', 'Реализм'],
        medium: 'Масло, холст',
        dimensions: {
            width: 131.5,
            height: 281,
            unit: 'см'
        },
        price: 6666666,
        imageUrl: 'https://example.com/images/barge-haulers.jpg',
        isFeatured: true,
        createdAt: '01-12-2025'
    },
    {
        id: 4,
        title: 'Мона Лиза',
        artist: 'Леонардо да Винчи',
        year: 1519,
        description: 'Легендарный поррет Лизы дель Джокондо. Самый известный портрет в истории искусства.',
        genre: ['Портрет', 'Ренессанс'],
        medium: 'Масло, тополевая доска',
        dimensions: {
            width: 77,
            height: 53,
            unit: 'см'
        },
        price: 500000,
        imageUrl: 'https://example.com/images/mona-lisa.jpg',
        isFeatured: true,
        createdAt: '02-12-2025'
    },
    {
        id: 5,
        title: 'Звездная ночь',
        artist: 'Ван Гог',
        year: 1889,
        description: 'Ночной вид из окна приюта в Сен-Реми. Один из самых узнаваемых шедевров постимпрессионизма.',
        genre: ['Пейзаж', 'Постимпрессионизм'],
        medium: 'Масло, холст',
        dimensions: {
            width: 73.7,
            height: 92.1,
            unit: 'см'
        },
        price: 95000000,
        imageUrl: 'https://example.com/images/starry-night.jpg',
        isFeatured: true,
        createdAt: '02-12-2025'
    },
    {
        id: 6,
        title: 'Герника',
        artist: 'Пикассо',
        year: 1937,
        description: 'Антивоенный шедевр, созданный в ответ на бомбардировку Герники. Символ ужасов войны.',
        genre: ['Кубизм', 'Политическое искусство'],
        medium: 'Масло, холст',
        dimensions: {
            width: 349,
            height: 776,
            unit: 'см'
        },
        price: 30000000,
        imageUrl: 'https://example.com/images/guernica.jpg',
        isFeatured: false,
        createdAt: '02-12-2025'
    },
    {
        id: 7,
        title: 'Крик',
        artist: 'Эдвард Мунк',
        year: 1893,
        description: 'Одна из самых известных картин экспрессионизма, изображающая человеческое отчаяние.',
        genre: ['Экспрессионизм', 'Символизм'],
        medium: 'Масло, темпера, пастель на картоне',
        dimensions: {
            width: 91,
            height: 73.5,
            unit: 'см'
        },
        price: 119900000,
        imageUrl: 'https://example.com/images/the-scream.jpg',
        isFeatured: true,
        createdAt: '2025-02-15'
    },
    {
        id: 8,
        title: 'Постоянство памяти',
        artist: 'Сальвадор Дали',
        year: 1931,
        description: 'Сюрреалистический шедевр с тающими часами, символ относительности времени.',
        genre: ['Сюрреализм'],
        medium: 'Масло, холст',
        dimensions: {
            width: 24,
            height: 33,
            unit: 'см'
        },
        price: 444444444444,
        imageUrl: 'https://example.com/images/persistence-of-memory.jpg',
        isFeatured: true,
        createdAt: '2025-02-18'
    },
    {
        id: 9,
        title: 'Иван Грозный и сын его Иван',
        artist: 'Илья Репин',
        year: 1885,
        description: 'Историческая драма, изображающая момент раскаяния царя после убийства сына.',
        genre: ['Историческая живопись', 'Реализм'],
        medium: 'Масло, холст',
        dimensions: {
            width: 199.5,
            height: 254,
            unit: 'см'
        },
        price: 333333333333,
        imageUrl: 'https://example.com/images/ivan-the-terrible.jpg',
        isFeatured: false,
        createdAt: '2025-02-20'
    }
];

module.exports = paintings;