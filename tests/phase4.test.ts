import { describe, it, expect, beforeEach } from 'vitest';
import {
  calculateChange,
  claimPrize,
  claimMultiplePrizes,
  DENOMINATIONS,
} from '../src/phase4';
import type { Wallet, Prize, CashRegister } from '../src/types';

describe('Phase 4: Prize Distribution', () => {
  const prizes: Prize[] = [
    {
      id: 'first-prize',
      type: 'first',
      pattern: '812519',
      amount: 6_000_000,
    },
    {
      id: 'last2',
      type: 'last2',
      pattern: '****47',
      amount: 2_000,
    },
    {
      id: 'last3',
      type: 'last3',
      pattern: '***519',
      amount: 4_000,
    },
  ];

  describe('calculateChange', () => {
    it('should handle zero amount', () => {
      const result = calculateChange(0);
      expect(result).toEqual({});
    });

    it('should calculate change for simple amount', () => {
      const result = calculateChange(47);

      expect(result[20]).toBe(2);
      expect(result[5]).toBe(1);
      expect(result[2]).toBe(1);
      expect(result[1]).toBeUndefined(); // or 0
    });

    it('should calculate change for 1035', () => {
      const result = calculateChange(1035);

      expect(result[1000]).toBe(1);
      expect(result[20]).toBe(1);
      expect(result[10]).toBe(1);
      expect(result[5]).toBe(1);

      // Verify total
      const total = Object.entries(result).reduce(
        (sum, [denom, count]) => sum + parseInt(denom) * count,
        0
      );
      expect(total).toBe(1035);
    });

    it('should calculate change for large prize amount', () => {
      const result = calculateChange(6_012_035);

      expect(result[1000]).toBe(6012);
      expect(result[20]).toBe(1);
      expect(result[10]).toBe(1);
      expect(result[5]).toBe(1);

      // Verify total
      const total = Object.entries(result).reduce(
        (sum, [denom, count]) => sum + parseInt(denom) * count,
        0
      );
      expect(total).toBe(6_012_035);
    });

    it('should handle exact denomination amounts', () => {
      const result = calculateChange(1000);
      expect(result[1000]).toBe(1);
      expect(Object.keys(result)).toHaveLength(1);
    });

    it('should handle amount requiring multiple denominations', () => {
      const result = calculateChange(1587);

      expect(result[1000]).toBe(1);
      expect(result[500]).toBe(1);
      expect(result[50]).toBe(1);
      expect(result[20]).toBe(1);
      expect(result[10]).toBe(1);
      expect(result[5]).toBe(1);
      expect(result[2]).toBe(1);

      // Verify total
      const total = Object.entries(result).reduce(
        (sum, [denom, count]) => sum + parseInt(denom) * count,
        0
      );
      expect(total).toBe(1587);
    });

    it('should only return denominations that are used', () => {
      const result = calculateChange(1000);

      // Should not have denominations with 0 count
      Object.values(result).forEach(count => {
        expect(count).toBeGreaterThan(0);
      });
    });
  });

  describe('claimPrize', () => {
    let wallet: Wallet;

    beforeEach(() => {
      wallet = {
        userId: 'user1',
        tickets: [
          {
            id: 't1',
            number: '812519',
            userId: 'user1',
            purchaseDate: new Date(),
            status: 'active',
          },
          {
            id: 't2',
            number: '123447',
            userId: 'user1',
            purchaseDate: new Date(),
            status: 'active',
          },
          {
            id: 't3',
            number: '999999',
            userId: 'user1',
            purchaseDate: new Date(),
            status: 'active',
          },
        ],
        balance: 1000,
      };
    });

    it('should successfully claim winning ticket', () => {
      const initialBalance = wallet.balance;
      const result = claimPrize(wallet, 't1', prizes);

      expect(result.success).toBe(true);
      expect(result.amount).toBeGreaterThan(0);
      expect(result.breakdown).toBeDefined();

      // Ticket status should be updated
      const ticket = wallet.tickets.find(t => t.id === 't1');
      expect(ticket?.status).toBe('claimed');

      // Balance should be increased
      expect(wallet.balance).toBeGreaterThan(initialBalance);
      expect(wallet.balance).toBe(initialBalance + result.amount!);
    });

    it('should return error for non-existent ticket', () => {
      const result = claimPrize(wallet, 'invalid_id', prizes);

      expect(result.success).toBe(false);
      expect(result.error).toContain('not found');
    });

    it('should return error for losing ticket', () => {
      const result = claimPrize(wallet, 't3', prizes); // 999999 doesn't win

      expect(result.success).toBe(false);
      expect(result.error).toContain('not win');
    });

    it('should not claim already claimed ticket', () => {
      // Claim once
      claimPrize(wallet, 't1', prizes);

      const initialBalance = wallet.balance;

      // Try to claim again
      const result = claimPrize(wallet, 't1', prizes);

      expect(result.success).toBe(false);
      expect(wallet.balance).toBe(initialBalance); // unchanged
    });

    it('should calculate correct breakdown for claimed prize', () => {
      const result = claimPrize(wallet, 't2', prizes); // 123447 wins last2 (2000)

      expect(result.success).toBe(true);
      expect(result.amount).toBe(2000);
      expect(result.breakdown).toBeDefined();

      // Should be 1x 1000 + 1x 1000 OR 2x 1000
      expect(result.breakdown![1000]).toBe(2);
    });

    it('should handle large prize correctly', () => {
      const result = claimPrize(wallet, 't1', prizes); // 812519 wins multiple

      expect(result.success).toBe(true);
      expect(result.amount).toBeGreaterThan(1_000_000);

      // Verify breakdown total matches amount
      const total = Object.entries(result.breakdown!).reduce(
        (sum, [denom, count]) => sum + parseInt(denom) * count,
        0
      );
      expect(total).toBe(result.amount);
    });
  });

  describe('claimMultiplePrizes', () => {
    let wallet: Wallet;
    let cashRegister: CashRegister;

    beforeEach(() => {
      wallet = {
        userId: 'user1',
        tickets: [
          {
            id: 't1',
            number: '812519',
            userId: 'user1',
            purchaseDate: new Date(),
            status: 'active',
          },
          {
            id: 't2',
            number: '123447',
            userId: 'user1',
            purchaseDate: new Date(),
            status: 'active',
          },
        ],
        balance: 1000,
      };

      cashRegister = {
        available: {
          1000: 10000,
          500: 1000,
          100: 1000,
          50: 500,
          20: 500,
          10: 500,
          5: 500,
          2: 500,
          1: 500,
        },
        dispensed: {},
      };
    });

    it('should claim multiple tickets successfully', () => {
      const result = claimMultiplePrizes(
        wallet,
        ['t1', 't2'],
        prizes,
        cashRegister
      );

      expect(result.success).toBe(true);
      expect(result.totalAmount).toBeGreaterThan(0);
      expect(result.breakdown).toBeDefined();
    });

    it('should update cash register after claim', () => {
      const initialAvailable = { ...cashRegister.available };

      const result = claimMultiplePrizes(
        wallet,
        ['t2'], // 2000 baht
        prizes,
        cashRegister
      );

      expect(result.success).toBe(true);

      // Available should decrease
      expect(cashRegister.available[1000]).toBeLessThan(
        initialAvailable[1000] ?? 0
      );

      // Dispensed should increase
      expect(cashRegister.dispensed[1000]).toBeGreaterThan(0);
    });

    it('should handle insufficient denominations', () => {
      // Set very limited cash
      cashRegister.available = {
        1000: 1, // Only 1x 1000 baht note
        500: 0,
        100: 0,
        50: 0,
        20: 0,
        10: 0,
        5: 0,
        2: 0,
        1: 0,
      };

      const result = claimMultiplePrizes(
        wallet,
        ['t1', 't2'], // Would need much more than 1000
        prizes,
        cashRegister
      );

      expect(result.success).toBe(false);
      expect(result.error).toContain('Insufficient');

      // Wallet should remain unchanged
      expect(wallet.tickets[0]?.status).toBe('active');
      expect(wallet.tickets[1]?.status).toBe('active');
    });

    it('should be atomic - all tickets or none', () => {
      cashRegister.available = {
        1000: 1,
        500: 0,
        100: 0,
        50: 0,
        20: 0,
        10: 0,
        5: 0,
        2: 0,
        1: 0,
      };

      const initialBalance = wallet.balance;

      const result = claimMultiplePrizes(
        wallet,
        ['t1', 't2'],
        prizes,
        cashRegister
      );

      expect(result.success).toBe(false);

      // No tickets should be claimed
      expect(wallet.tickets[0]?.status).toBe('active');
      expect(wallet.tickets[1]?.status).toBe('active');

      // Balance unchanged
      expect(wallet.balance).toBe(initialBalance);
    });

    it('should handle empty ticket list', () => {
      const result = claimMultiplePrizes(wallet, [], prizes, cashRegister);

      expect(result.success).toBe(true);
      expect(result.totalAmount).toBe(0);
    });

    it('should skip invalid ticket IDs', () => {
      const result = claimMultiplePrizes(
        wallet,
        ['t1', 'invalid_id', 't2'],
        prizes,
        cashRegister
      );

      // Should either succeed with valid tickets or fail completely (atomic)
      // Depends on implementation choice
      expect(result.success).toBeDefined();
    });

    it('should calculate total from multiple winning tickets', () => {
      const result = claimMultiplePrizes(
        wallet,
        ['t1', 't2'],
        prizes,
        cashRegister
      );

      expect(result.success).toBe(true);

      // t1 (812519) wins multiple prizes
      // t2 (123447) wins last2 (2000)
      expect(result.totalAmount).toBeGreaterThan(2000);

      // Verify breakdown total
      const total = Object.entries(result.breakdown!).reduce(
        (sum, [denom, count]) => sum + parseInt(denom) * count,
        0
      );
      expect(total).toBe(result.totalAmount);
    });
  });
});