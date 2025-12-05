import React, { useState } from 'react';
import './PaintingCard.css';

const PaintingCard = ({ painting }) => {
  const [imageError, setImageError] = useState(false);

  // Проверка на отсутствие данных
  if (!painting) {
    return (
      <div className="painting-card loading">
        <div className="loading-spinner"></div>
        <p>Загрузка...</p>
      </div>
    );
  }

  // Обработчик ошибки изображения
  const handleImageError = () => {
    setImageError(true);
  };

  // Усечение описания
  const truncateDescription = (text, maxLength = 100) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  // Форматирование цены
  const formatPrice = (price) => {
    if (price <= 0) return 'Бесплатно';
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
      maximumFractionDigits: 0
    }).format(price);
  };

  const { title, artist, year, imageUrl, description, genre = [], price } = painting;

  return (
    <div className="painting-card">
      <div className="painting-image-container">
        {imageError ? (
          <div className="image-placeholder">
            <span>Изображение не найдено</span>
          </div>
        ) : (
          <img
            src={imageUrl}
            alt={title}
            className="painting-image"
            onError={handleImageError}
            loading="lazy"
          />
        )}
      </div>
      
      <div className="painting-content">
        <div className="painting-header">
          <h3 className="painting-title">{title}</h3>
          <div className="painting-meta">
            <span className="painting-year">{year}</span>
            {price > 0 && (
              <span className="painting-price">{formatPrice(price)}</span>
            )}
          </div>
        </div>
        
        <p className="painting-artist">Художник: {artist}</p>
        
        <p className="painting-description">
          {truncateDescription(description)}
        </p>
        
        <div className="painting-genres">
          {genre.map((g, index) => (
            <span key={index} className="genre-tag">
              {g}
            </span>
          ))}
        </div>
        
        <button className="details-button">
          Подробнее
        </button>
      </div>
    </div>
  );
};

export default PaintingCard;