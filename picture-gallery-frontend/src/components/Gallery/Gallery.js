import React from 'react';
import PaintingCard from '../PaintingCard/PaintingCard';
import './Gallery.css';

const tempPaintings = [
  {
    id: 1,
    title: "Звездная ночь",
    artist: "Винсент Ван Гог",
    year: 1889,
    description: "Одна из самых известных картин Ван Гога, изображающая ночной вид из окна его приюта в Сен-Реми-де-Прованс.",
    genre: ["Пейзаж", "Постимпрессионизм"],
    price: 95000000,
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ea/Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg/1920px-Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg"
  },
  {
    id: 2,
    title: "Девочка с персиками",
    artist: "Валентин Серов",
    year: 1887,
    description: "Портрет Веры Мамонтовой, дочери известного промышленника и мецената Саввы Мамонтова.",
    genre: ["Портрет", "Реализм"],
    price: 0,
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/Serov_devochka_s_persikami.jpg/800px-Serov_devochka_s_persikami.jpg"
  },
  {
    id: 3,
    title: "Черный квадрат",
    artist: "Казимир Малевич",
    year: 1915,
    description: "Самое известное произведение Казимира Малевича, икона супрематизма и современного искусства.",
    genre: ["Абстракция", "Супрематизм"],
    price: 20000000,
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/Black_Square.jpg/800px-Black_Square.jpg"
  },
  {
    id: 4,
    title: "Мона Лиза",
    artist: "Леонардо да Винчи",
    year: 1519,
    description: "Легендарный портрет Лизы дель Джокондо. Самый известный портрет в истории искусства.",
    genre: ["Портрет", "Ренессанс"],
    price: 500000,
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/Mona_Lisa%2C_by_Leonardo_da_Vinci%2C_from_C2RMF_retouched.jpg/800px-Mona_Lisa%2C_by_Leonardo_da_Vinci%2C_from_C2RMF_retouched.jpg"
  },
  {
    id: 5,
    title: "Бурлаки на Волге",
    artist: "Илья Репин",
    year: 1873,
    description: "Социальная драма, изображающая тяжелый труд бурлаков. Критика социальной несправедливости.",
    genre: ["Жанровая живопись", "Реализм"],
    price: 6666666,
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/73/Ilja_Jefimowitsch_Repin_Burlaki_an_der_Wolga.jpg/800px-Ilja_Jefimowitsch_Repin_Burlaki_an_der_Wolga.jpg"
  },
  {
    id: 6,
    title: "Крик",
    artist: "Эдвард Мунк",
    year: 1893,
    description: "Одна из самых известных картин экспрессионизма, изображающая человеческое отчаяние.",
    genre: ["Экспрессионизм", "Символизм"],
    price: 119900000,
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f4/The_Scream.jpg/800px-The_Scream.jpg"
  }
];

const Gallery = () => {
  return (
    <section id="gallery" className="gallery">
      <div className="gallery-container">
        <h2 className="gallery-title">🎨 Коллекция картин</h2>
        <p className="gallery-subtitle">Насладитесь нашими лучшими произведениями искусства</p>
        
        <div className="gallery-grid">
          {tempPaintings.map(painting => (
            <PaintingCard key={painting.id} painting={painting} />
          ))}
        </div>
        
        <div className="gallery-stats">
          <div className="stat-card">
            <h3>{tempPaintings.length}</h3>
            <p>Всего картин</p>
          </div>
          <div className="stat-card">
            <h3>{tempPaintings.filter(p => p.price > 0).length}</h3>
            <p>Платных картин</p>
          </div>
          <div className="stat-card">
            <h3>{Math.min(...tempPaintings.map(p => p.year))}</h3>
            <p>Самый ранний год</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Gallery;