import { describe, it, expect } from 'vitest';
import { isValidLotteryNumber, matchesPattern } from '../src/phase1';

describe('Phase 1: Foundation', () => {
  describe('isValidLotteryNumber', () => {
    it('should accept valid 6-digit numbers', () => {
      expect(isValidLotteryNumber('812519')).toBe(true);
      expect(isValidLotteryNumber('123456')).toBe(true);
      expect(isValidLotteryNumber('000001')).toBe(true);
      expect(isValidLotteryNumber('999999')).toBe(true);
    });

    it('should reject numbers with wrong length', () => {
      expect(isValidLotteryNumber('12345')).toBe(false); // 5 digits
      expect(isValidLotteryNumber('1234567')).toBe(false); // 7 digits
      expect(isValidLotteryNumber('')).toBe(false); // empty
      expect(isValidLotteryNumber('1')).toBe(false); // 1 digit
    });

    it('should reject non-numeric characters', () => {
      expect(isValidLotteryNumber('abc123')).toBe(false);
      expect(isValidLotteryNumber('12-456')).toBe(false);
      expect(isValidLotteryNumber('12 456')).toBe(false);
      expect(isValidLotteryNumber('12.456')).toBe(false);
    });

    it('should handle edge cases', () => {
      expect(isValidLotteryNumber('000000')).toBe(true); // all zeros
      expect(isValidLotteryNumber('      ')).toBe(false); // spaces
    });
  });

  describe('matchesPattern', () => {
    it('should match exact patterns', () => {
      expect(matchesPattern('812519', '812519')).toBe(true);
      expect(matchesPattern('123456', '123456')).toBe(true);
      expect(matchesPattern('000000', '000000')).toBe(true);
    });

    it('should match wildcard patterns - last 2 digits', () => {
      expect(matchesPattern('812547', '****47')).toBe(true);
      expect(matchesPattern('123447', '****47')).toBe(true);
      expect(matchesPattern('000047', '****47')).toBe(true);
      expect(matchesPattern('999947', '****47')).toBe(true);
    });

    it('should match wildcard patterns - last 3 digits', () => {
      expect(matchesPattern('812519', '***519')).toBe(true);
      expect(matchesPattern('123519', '***519')).toBe(true);
      expect(matchesPattern('000519', '***519')).toBe(true);
      expect(matchesPattern('999518', '***519')).toBe(false);
    });

    it('should match wildcard patterns - front 3 digits', () => {
      expect(matchesPattern('812519', '812***')).toBe(true);
      expect(matchesPattern('812000', '812***')).toBe(true);
      expect(matchesPattern('812999', '812***')).toBe(true);
      expect(matchesPattern('813519', '812***')).toBe(false);
    });

    it('should not match different patterns', () => {
      expect(matchesPattern('999999', '812519')).toBe(false);
      expect(matchesPattern('123456', '****47')).toBe(false);
      expect(matchesPattern('123456', '***519')).toBe(false);
    });

    it('should handle all wildcards', () => {
      expect(matchesPattern('123456', '******')).toBe(true);
      expect(matchesPattern('000000', '******')).toBe(true);
    });

    it('should handle mixed wildcards', () => {
      expect(matchesPattern('812519', '8*2*1*')).toBe(true);
      expect(matchesPattern('801214', '8*2*1*')).toBe(false);
      expect(matchesPattern('712519', '8*2*1*')).toBe(false);
    });
  });
});