import reactConfig from '@achieveai/config-vitest/react';
import { defineConfig, mergeConfig } from 'vitest/config';

export default mergeConfig(
  reactConfig,
  defineConfig({
    test: {
      name: 'ui',
    },
  })
);
