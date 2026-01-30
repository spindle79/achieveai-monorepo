import baseConfig from '@achieveai/config-vitest';
import { defineConfig, mergeConfig } from 'vitest/config';

export default mergeConfig(
  baseConfig,
  defineConfig({
    test: {
      name: 'utils',
    },
  })
);
