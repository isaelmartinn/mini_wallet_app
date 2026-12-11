module.exports = {
  root: true,
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 2021,
    sourceType: 'module',
    ecmaFeatures: {
      jsx: true,
    },
    project: './tsconfig.json',
  },
  extends: [
    '@react-native',
    'plugin:@typescript-eslint/recommended',
    'plugin:react/recommended',
    'plugin:react-hooks/recommended',
    'prettier',
    'plugin:prettier/recommended',
  ],
  plugins: ['@typescript-eslint', 'react', 'react-hooks', 'prettier', 'jest'],
  rules: {
    '@typescript-eslint/no-explicit-any': 'error',
    '@typescript-eslint/explicit-function-return-type': 'off',
    '@typescript-eslint/explicit-module-boundary-types': 'off',
    '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    'react/react-in-jsx-scope': 'off',
    'react/prop-types': 'off',
    'react-hooks/rules-of-hooks': 'error',
    'react-hooks/exhaustive-deps': 'warn',
    'prettier/prettier': 'error',
  },
  settings: {
    react: {
      version: 'detect',
    },
  },
  overrides: [
    {
      files: ['**/*.test.ts', '**/*.test.tsx', 'jest.setup.js'],
      extends: ['plugin:jest/recommended'],
      env: {
        'jest/globals': true,
      },
    },
    {
      files: ['src/contexts/authentication/**/*.{ts,tsx}'],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              {
                group: [
                  '@contexts/contacts/**',
                  '@contexts/transactions/**',
                  '@contexts/wallet/**',
                ],
                message:
                  'Import other contexts through their root (@contexts/<name>), not their internal files.',
              },
            ],
          },
        ],
      },
    },
    {
      files: ['src/contexts/contacts/**/*.{ts,tsx}'],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              {
                group: [
                  '@contexts/authentication/**',
                  '@contexts/transactions/**',
                  '@contexts/wallet/**',
                ],
                message:
                  'Import other contexts through their root (@contexts/<name>), not their internal files.',
              },
            ],
          },
        ],
      },
    },
    {
      files: ['src/contexts/transactions/**/*.{ts,tsx}'],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              {
                group: [
                  '@contexts/authentication/**',
                  '@contexts/contacts/**',
                  '@contexts/wallet/**',
                ],
                message:
                  'Import other contexts through their root (@contexts/<name>), not their internal files.',
              },
            ],
          },
        ],
      },
    },
    {
      files: ['src/contexts/wallet/**/*.{ts,tsx}'],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              {
                group: [
                  '@contexts/authentication/**',
                  '@contexts/contacts/**',
                  '@contexts/transactions/**',
                ],
                message:
                  'Import other contexts through their root (@contexts/<name>), not their internal files.',
              },
            ],
          },
        ],
      },
    },
    {
      files: ['src/core/navigation/**/*.{ts,tsx}'],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              {
                group: ['@contexts/*/**'],
                message:
                  'Import contexts through their root (@contexts/<name>), not their internal files.',
              },
            ],
          },
        ],
      },
    },
  ],
};
