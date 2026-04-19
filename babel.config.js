module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      [
        'module-resolver',
        {
          root: ['./'],
          alias: {
            '@core': './src/core',
            '@spaces': './src/spaces',
          },
        },
      ],
      'react-native-reanimated/plugin',
    ],
  };
};
