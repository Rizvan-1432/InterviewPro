import { describe, expect, it } from 'vitest';
import { API_WAKE_DELAY_MS } from './apiWake';

describe('api wake', () => {
  it('shows the wake hint after about 2.5 seconds', () => {
    expect(API_WAKE_DELAY_MS).toBe(2500);
  });
});
