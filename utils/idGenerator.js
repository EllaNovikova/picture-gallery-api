const paintings = require('../data/paintingsData');

const generateNextId = () => {
  if (paintings.length === 0) return 1;
  const maxId = Math.max(...paintings.map(painting => painting.id));
  return maxId + 1;
};

const isIdUnique = (id) => {
  return !paintings.some(painting => painting.id === id);
};

const generateCurrentDate = () => {
  return new Date().toISOString().split('T')[0]; 
};

module.exports = {
  generateNextId,
  isIdUnique,
  generateCurrentDate
};