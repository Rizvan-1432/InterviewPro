import { describe, expect, it } from 'vitest';
import { isKnownAppPath, pathForTab, tabFromPath } from './appHistory';

describe('appHistory', () => {
  it('maps tabs to stable paths and back', () => {
    expect(pathForTab('home')).toBe('/');
    expect(pathForTab('study')).toBe('/practice');
    expect(tabFromPath('/')).toBe('home');
    expect(tabFromPath('/categories')).toBe('categories');
    expect(tabFromPath('/practice')).toBe('study');
    expect(tabFromPath('/practice/')).toBe('study');
    expect(tabFromPath('/learned')).toBe('learned');
    expect(tabFromPath('/profile')).toBe('profile');
  });

  it('treats unknown paths as home for SPA fallbacks', () => {
    expect(tabFromPath('/unknown')).toBe('home');
    expect(isKnownAppPath('/categories')).toBe(true);
    expect(isKnownAppPath('/nope')).toBe(false);
  });
});
