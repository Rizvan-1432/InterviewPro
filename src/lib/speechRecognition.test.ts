import { describe, expect, it } from 'vitest';
import { isSpeechRecognitionSupported } from './speechRecognition';

describe('speech recognition', () => {
  it('reports unsupported in the unit-test environment without a browser API', () => {
    expect(isSpeechRecognitionSupported()).toBe(false);
  });
});
