import React from 'react';
import './Header.css';

const Header = () => {
  return (
    <header className="header">
      <div className="header-container">
        <h1 className="header-title">🎨 Галерея картин</h1>
        <nav className="header-nav">
          <ul className="nav-list">
            <li><a href="#gallery">Галерея</a></li>
            <li><a href="#about">О проекте</a></li>
            <li><a href="#contact">Контакты</a></li>
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default Header;