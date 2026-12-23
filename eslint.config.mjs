import js from '@eslint/js'
import babel from '@babel/eslint-parser'
import hooks from 'eslint-plugin-react-hooks'

// Babel parses TypeScript syntax without loading the compiler API.
function typescript(files, plugins) {
  return {
    files,
    languageOptions: {
      parser: babel,
      parserOptions: {
        requireConfigFile: false,
        babelOptions: {
          babelrc: false,
          configFile: false,
          parserOpts: { plugins },
        },
      },
    },
    // tsc checks these rules for type-only imports and declarations too.
    rules: {
      'no-undef': 'off',
      'no-unused-vars': 'off',
      'no-redeclare': 'off',
    },
  }
}

export default [
  { ignores: ['resources/assets/src/scripts/urls.ts'] },
  js.configs.recommended,
  typescript(['**/*.ts'], ['typescript']),
  typescript(['**/*.d.ts'], [['typescript', { dts: true }]]),
  typescript(['**/*.tsx'], ['typescript', 'jsx']),
  {
    files: ['resources/assets/src/**/*.{ts,tsx}'],
    plugins: { 'react-hooks': hooks },
    rules: { 'react-hooks/rules-of-hooks': 'error' },
  },
  {
    files: ['postcss.config.js'],
    languageOptions: { sourceType: 'commonjs' },
  },
]
