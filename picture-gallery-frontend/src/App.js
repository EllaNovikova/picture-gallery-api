import React from 'react';
import Header from './components/Header/Header';
import Gallery from './components/Gallery/Gallery';
import './App.css';

function App() {
  return (
    <div className="App">
      <Header />
      
      <main>
        <Gallery />
      </main>
      
      <footer className="footer">
        <div className="footer-container">
          <p>&copy; 2025 Галерея картин. Все права защищены.</p>
          <p>Создано с ❤️ для ценителей искусства</p>
          <div className="footer-links">
            <a href="#privacy">Политика конфиденциальности</a>
            <a href="#terms">Условия использования</a>
            <a href="#contact">Свяжитесь с нами</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;