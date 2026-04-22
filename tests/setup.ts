import '@testing-library/jest-dom';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

// Cleanup after each test
afterEach(() => {
  cleanup();
});

// Mock IndexedDB
vi.mock('idb', () => ({
  openDB: vi.fn(() => ({
    add: vi.fn(),
    get: vi.fn(),
    getAll: vi.fn(),
    delete: vi.fn(),
    put: vi.fn(),
    clear: vi.fn(),
    transaction: vi.fn(() => ({
      store: {
        index: vi.fn(() => ({
          getAll: vi.fn(),
        })),
        delete: vi.fn(),
        put: vi.fn(),
      },
      done: Promise.resolve(),
    })),
  })),
}));

// Mock environment variables
vi.mock('@/lib/constants', async () => {
  const actual = await vi.importActual('@/lib/constants');
  return {
    ...actual,
    API_BASE_URL: 'https://test-api.example.com',
  };
});
