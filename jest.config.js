module.exports = {
  transform: {
    '^.+\\.(ts|tsx)$': [
      'babel-jest',
      {
        presets: [
          ['@babel/preset-env', { targets: { node: 'current' } }],
          '@babel/preset-typescript',
        ],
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
        ],
      },
    ],
  },
  testMatch: ['<rootDir>/src/__tests__/**/*.test.ts'],
  setupFiles: ['<rootDir>/jest.setup.ts'],
  moduleNameMapper: {
    '^@core/(.*)$': '<rootDir>/src/core/$1',
    '^@spaces/(.*)$': '<rootDir>/src/spaces/$1',
  },
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
};
