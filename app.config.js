const app = require('./app.json').expo;

module.exports = {
  ...app,
  plugins: [
    ['expo-router', process.env.EXPO_PUBLIC_IMAGE_PROXY_ORIGIN ? { origin: process.env.EXPO_PUBLIC_IMAGE_PROXY_ORIGIN } : {}],
    ['expo-status-bar', { style: 'light' }],
    'expo-image',
  ],
};
