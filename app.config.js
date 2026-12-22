const app = require('./app.json').expo;

module.exports = {
  ...app,
  plugins: [
    'expo-router',
    ['expo-status-bar', { style: 'light' }],
    'expo-image',
  ],
};
