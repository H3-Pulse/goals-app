module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      [
        'module-resolver',
        {
          root: ['./'],
          alias: { '@': './src' },
        },
      ],
      // reanimated plugin duhet të jetë gjithmonë i fundit në listë
      'react-native-reanimated/plugin',
    ],
  };
};
