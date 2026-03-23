import { describe, it, expect, beforeEach } from 'vitest';
import {
  purchaseTickets,
  getTransactionHistory,
  flattenObject,
} from '../src/phase2';
import type { Wallet, Transaction } from '../src/types';

describe('Phase 2: Purchase System', () => {
  describe('purchaseTickets', () => {
    let wallet: Wallet;

    beforeEach(() => {
      wallet = {
        userId: 'user1',
        tickets: [],
        balance: 1000,
      };
    });

    it('should successfully purchase valid tickets', () => {
      const result = purchaseTickets(wallet, {
        userId: 'user1',
        numbers: ['123456', '789012'],
        pricePerTicket: 80,
      });

      expect(result.success).toBe(true);
      expect(result.tickets).toHaveLength(2);
      expect(wallet.balance).toBe(840); // 1000 - (2 * 80)
      expect(wallet.tickets).toHaveLength(2);
    });

    it('should enforce duplicate limit of 6 per number', () => {
      // Purchase 6 of the same number - should succeed
      const result1 = purchaseTickets(wallet, {
        userId: 'user1',
        numbers: Array(6).fill('123456'),
        pricePerTicket: 80,
      });

      expect(result1.success).toBe(true);
      expect(wallet.tickets).toHaveLength(6);

      // Try to purchase 1 more - should fail
      const result2 = purchaseTickets(wallet, {
        userId: 'user1',
        numbers: ['123456'],
        pricePerTicket: 80,
      });

      expect(result2.success).toBe(false);
      expect(result2.error).toContain('123456');
      expect(wallet.tickets).toHaveLength(6); // unchanged
    });

    it('should count existing + new tickets for duplicate limit', () => {
      // Purchase 4 tickets first
      purchaseTickets(wallet, {
        userId: 'user1',
        numbers: Array(4).fill('123456'),
        pricePerTicket: 80,
      });

      // Try to purchase 3 more (total would be 7) - should fail
      const result = purchaseTickets(wallet, {
        userId: 'user1',
        numbers: Array(3).fill('123456'),
        pricePerTicket: 80,
      });

      expect(result.success).toBe(false);
      expect(wallet.tickets).toHaveLength(4); // unchanged
    });

    it('should allow up to 6 of same number in single purchase', () => {
      const result = purchaseTickets(wallet, {
        userId: 'user1',
        numbers: Array(6).fill('123456'),
        pricePerTicket: 80,
      });

      expect(result.success).toBe(true);
      expect(wallet.tickets).toHaveLength(6);
    });

    it('should check sufficient balance', () => {
      const result = purchaseTickets(wallet, {
        userId: 'user1',
        numbers: Array(20).fill('123456'), // Would cost 1600
        pricePerTicket: 80,
      });

      expect(result.success).toBe(false);
      // expect(result.error).toContain('balance');
      expect(wallet.balance).toBe(1000); // unchanged
      expect(wallet.tickets).toHaveLength(0); // no tickets added
    });

    it('should validate all numbers before purchase', () => {
      const result = purchaseTickets(wallet, {
        userId: 'user1',
        numbers: ['123456', 'invalid', '789012'],
        pricePerTicket: 80,
      });

      expect(result.success).toBe(false);
      expect(result.error).toContain('invalid');
      expect(wallet.tickets).toHaveLength(0); // atomic - none added
      expect(wallet.balance).toBe(1000); // unchanged
    });

    it('should be atomic operation (all or nothing)', () => {
      const result = purchaseTickets(wallet, {
        userId: 'user1',
        numbers: ['123456', '12345'], // second is invalid
        pricePerTicket: 80,
      });

      expect(result.success).toBe(false);
      expect(wallet.tickets).toHaveLength(0); // none added
      expect(wallet.balance).toBe(1000); // unchanged
    });

    it('should allow different numbers without limit', () => {
      const result = purchaseTickets(wallet, {
        userId: 'user1',
        numbers: ['123456', '789012', '111111', '222222'],
        pricePerTicket: 80,
      });

      expect(result.success).toBe(true);
      expect(wallet.tickets).toHaveLength(4);
    });

    it('should handle empty purchase', () => {
      const result = purchaseTickets(wallet, {
        userId: 'user1',
        numbers: [],
        pricePerTicket: 80,
      });

      expect(result.success).toBe(true);
      expect(wallet.tickets).toHaveLength(0);
      expect(wallet.balance).toBe(1000);
    });
  });

  describe('getTransactionHistory', () => {
    const transactions: Transaction[] = [
      {
        id: 'tx1',
        userId: 'user1',
        type: 'purchase',
        amount: 160,
        tickets: ['t1', 't2'],
        timestamp: new Date('2024-01-01'),
      },
      {
        id: 'tx2',
        userId: 'user1',
        type: 'claim_prize',
        amount: 2000,
        tickets: ['t3'],
        timestamp: new Date('2024-01-05'),
      },
      {
        id: 'tx3',
        userId: 'user2',
        type: 'purchase',
        amount: 80,
        tickets: ['t4'],
        timestamp: new Date('2024-01-03'),
      },
    ];

    it('should filter by userId', () => {
      const result = getTransactionHistory(transactions, 'user1');
      expect(result).toHaveLength(2);
      expect(result.every((tx) => tx.userId === 'user1')).toBe(true);
    });

    it('should filter by transaction type', () => {
      const result = getTransactionHistory(transactions, 'user1', {
        type: 'purchase',
      });
      expect(result).toHaveLength(1);
      expect(result[0]?.type).toBe('purchase');
    });

    it('should filter by date range', () => {
      const result = getTransactionHistory(transactions, 'user1', {
        fromDate: new Date('2024-01-02'),
        toDate: new Date('2024-01-06'),
      });
      expect(result).toHaveLength(1);
      expect(result[0]?.id).toBe('tx2');
    });

    it('should handle no matches', () => {
      const result = getTransactionHistory(transactions, 'user3');
      expect(result).toHaveLength(0);
    });
  });

  describe('flattenObject', () => {
    it('should flatten simple nested object', () => {
      const obj = {
        name: 'John',
        address: {
          city: 'Bangkok',
          code: 10310,
        },
      };

      const result = flattenObject(obj);

      expect(result).toEqual({
        name: 'John',
        'address.city': 'Bangkok',
        'address.code': 10310,
      });
    });

    it('should flatten deeply nested objects', () => {
      const obj = {
        level1: {
          level2: {
            level3: {
              value: 'deep',
            },
          },
        },
      };

      const result = flattenObject(obj);

      expect(result).toEqual({
        'level1.level2.level3.value': 'deep',
      });
    });

    it('should keep arrays as-is', () => {
      const obj = {
        items: [1, 2, 3],
        nested: {
          array: ['a', 'b'],
        },
      };

      const result = flattenObject(obj);

      expect(result).toEqual({
        items: [1, 2, 3],
        'nested.array': ['a', 'b'],
      });
    });

    it('should handle empty objects', () => {
      const obj = {
        empty: {},
        nested: {
          alsoEmpty: {},
        },
      };

      const result = flattenObject(obj);

      expect(result).toEqual({
        empty: {},
        'nested.alsoEmpty': {},
      });
    });

    it('should handle mixed types', () => {
      const obj = {
        string: 'value',
        number: 42,
        boolean: true,
        nullValue: null,
        nested: {
          inner: 'data',
        },
      };

      const result = flattenObject(obj);

      expect(result).toEqual({
        string: 'value',
        number: 42,
        boolean: true,
        nullValue: null,
        'nested.inner': 'data',
      });
    });

    it('should flatten complex transaction object', () => {
      const transaction = {
        id: 'tx_001',
        metadata: {
          channel: 'mobile_app',
          promotion: {
            code: 'LUCKY20',
            discount: 20,
          },
          payment: {
            method: 'credit_card',
            card: {
              last4: '1234',
              brand: 'VISA',
            },
          },
        },
      };

      const result = flattenObject(transaction);

      expect(result).toEqual({
        id: 'tx_001',
        'metadata.channel': 'mobile_app',
        'metadata.promotion.code': 'LUCKY20',
        'metadata.promotion.discount': 20,
        'metadata.payment.method': 'credit_card',
        'metadata.payment.card.last4': '1234',
        'metadata.payment.card.brand': 'VISA',
      });
    });
  });
});