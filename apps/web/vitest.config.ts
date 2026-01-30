import reactConfig from '@achieveai/config-vitest/react';
import { defineConfig, mergeConfig } from 'vitest/config';
import path from 'path';

export default mergeConfig(
  reactConfig,
  defineConfig({
    test: {
      name: 'web',
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
  })
);
