module.exports = {
  extends: ['@achieveai/config-eslint/next'],
  parserOptions: {
    project: './tsconfig.json',
    tsconfigRootDir: __dirname,
  },
};
