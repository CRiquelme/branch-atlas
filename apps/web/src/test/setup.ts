import '@testing-library/jest-dom/vitest';

if (!globalThis.ResizeObserver) {
  globalThis.ResizeObserver = class ResizeObserverStub implements ResizeObserver {
    constructor(callback: ResizeObserverCallback) {
      void callback;
    }

    observe() {}

    unobserve() {}

    disconnect() {}
  };
}
