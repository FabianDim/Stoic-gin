const shared = {
  rootDir: __dirname,
  clearMocks: true,
  restoreMocks: true,
  // Prefer source over the compiled JavaScript checked into server/src.
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],
  transform: { '^.+\\.[jt]sx?$': '<rootDir>/tests/transform.cjs' },
  moduleNameMapper: {
    // Asset mappings must precede aliases, since the first matching rule wins.
    '\\.(png|jpg|svg)$': '<rootDir>/tests/file-mock.cjs',
    '\\.css$': '<rootDir>/tests/style-mock.cjs',
    '^@/(.*)$': '<rootDir>/client/src/$1',
    '^@shared/(.*)$': '<rootDir>/shared/$1',
  },
};

module.exports = {
  projects: [
    {
      ...shared,
      displayName: 'client',
      testEnvironment: 'jsdom',
      setupFilesAfterEnv: ['<rootDir>/tests/setup-client.js'],
      testMatch: ['<rootDir>/tests/client/**/*.test.[jt]s?(x)'],
    },
    {
      ...shared,
      displayName: 'server',
      moduleNameMapper: { ...shared.moduleNameMapper, '^stripe$': require.resolve('stripe') },
      testEnvironment: 'node',
      testMatch: ['<rootDir>/tests/server/**/*.test.js', '<rootDir>/tests/database/**/*.test.js'],
    },
  ],
  collectCoverageFrom: [
    'server/src/app.ts',
    'server/src/stripe-intergration.ts',
    'client/src/components/functional/CartContext.tsx',
    'client/src/components/functional/useCart.ts',
    'client/src/pages/Checkout.tsx',
    'client/src/pages/OrderSuccessPage.tsx',
    'client/src/pages/OrderFailurePage.tsx',
    'client/src/components/AddToCartButton.tsx',
    'client/src/components/cart/*.tsx',
    'client/src/components/LocationSearch.tsx',
    'client/src/components/MapComponent.tsx',
    'client/src/constants/APIConstants.ts',
    'client/src/Mappers/CartMapper.tsx',
    'client/src/utilities/*.ts',
  ],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'json-summary'],
  coverageThreshold: {
    global: { statements: 85, branches: 75, functions: 85, lines: 85 },
  },
};
