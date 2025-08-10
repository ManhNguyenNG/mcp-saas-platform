// Mock ResizeObserver for tests
const mockResizeObserver = {
  callback: null as ResizeObserverCallback | null,
  constructor(cb: ResizeObserverCallback) {
    this.callback = cb;
  },
  observe() {},
  unobserve() {},
  disconnect() {}
};

// @ts-ignore
global.ResizeObserver = mockResizeObserver as any;
