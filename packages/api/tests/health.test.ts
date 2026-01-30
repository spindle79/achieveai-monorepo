import { describe, expect, it } from 'vitest';
import { appRouter } from '../src';
import { createContext } from '../src/trpc';

describe('Health Router', () => {
  const caller = appRouter.createCaller(createContext());

  describe('check', () => {
    it('should return health status', async () => {
      const result = await caller.health.check();

      expect(result).toMatchObject({
        status: 'ok',
        timestamp: expect.any(String),
        uptime: expect.any(Number),
      });
    });

    it('should return valid ISO timestamp', async () => {
      const result = await caller.health.check();
      const date = new Date(result.timestamp);

      expect(date.toISOString()).toBe(result.timestamp);
    });
  });

  describe('ping', () => {
    it('should return pong', async () => {
      const result = await caller.health.ping();

      expect(result).toEqual({ message: 'pong' });
    });
  });
});
