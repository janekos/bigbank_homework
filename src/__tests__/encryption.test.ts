import { rot13Decode } from '../utils/encryption';

describe('encryption', () => {
  test('rot13Decode decodes ROT13 encoded strings', () => {
    expect(rot13Decode('Uryyb')).toBe('Hello');
    expect(rot13Decode('Jbeyq')).toBe('World');
    expect(rot13Decode('ABC')).toBe('NOP');
    expect(rot13Decode('xyz')).toBe('klm');
    expect(rot13Decode('123!@#')).toBe('123!@#'); // non-letters unchanged
  });
});