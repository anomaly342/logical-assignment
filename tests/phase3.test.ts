import { describe, it, expect } from 'vitest';
import {
  checkTicketPrizes,
  checkWalletPrizes,
  checkWalletPrizesOptimized,
} from '../src/phase3';
import type { Ticket, Prize, Wallet } from '../src/types';

describe('Phase 3: Prize Checking', () => {
  const prizes: Prize[] = [
    {
      id: 'first-prize',
      type: 'first',
      pattern: '812519',
      amount: 6_000_000,
      description: 'รางวัลที่ 1',
    },
    {
      id: 'last2',
      type: 'last2',
      pattern: '****47',
      amount: 2_000,
      description: 'รางวัลเลขท้าย 2 ตัว',
    },
    {
      id: 'last3',
      type: 'last3',
      pattern: '***519',
      amount: 4_000,
      description: 'รางวัลเลขท้าย 3 ตัว',
    },
    {
      id: 'front3',
      type: 'front3',
      pattern: '812***',
      amount: 4_000,
      description: 'รางวัลเลขหน้า 3 ตัว',
    },
  ];

  const createTicket = (number: string, id: string = `ticket_${number}`): Ticket => ({
    id,
    number,
    userId: 'user1',
    purchaseDate: new Date(),
    status: 'active',
  });

  describe('checkTicketPrizes', () => {
    it('should return no prizes for non-winning ticket', () => {
      const ticket = createTicket('999999');
      const result = checkTicketPrizes(ticket, prizes);

      expect(result.ticket).toBe(ticket);
      expect(result.prizes).toHaveLength(0);
      expect(result.totalAmount).toBe(0);
    });

    it('should detect first prize winner', () => {
      const ticket = createTicket('812519');
      const result = checkTicketPrizes(ticket, prizes);

      expect(result.prizes).toHaveLength(4); // wins all 4 prizes!
      expect(result.totalAmount).toBe(6_000_000 + 2_000 + 4_000 + 4_000); // 6,010,000

      const prizeIds = result.prizes.map(p => p.id);
      expect(prizeIds).toContain('first-prize');
      expect(prizeIds).toContain('last3');
      expect(prizeIds).toContain('front3');
    });

    it('should detect last 2 digits winner only', () => {
      const ticket = createTicket('123447');
      const result = checkTicketPrizes(ticket, prizes);

      expect(result.prizes).toHaveLength(1);
      expect(result.prizes[0]?.id).toBe('last2');
      expect(result.totalAmount).toBe(2_000);
    });

    it('should detect last 3 digits winner', () => {
      const ticket = createTicket('999519');
      const result = checkTicketPrizes(ticket, prizes);

      expect(result.prizes).toHaveLength(1);
      expect(result.prizes[0]?.id).toBe('last3');
      expect(result.totalAmount).toBe(4_000);
    });

    it('should detect front 3 digits winner', () => {
      const ticket = createTicket('812000');
      const result = checkTicketPrizes(ticket, prizes);

      expect(result.prizes).toHaveLength(1);
      expect(result.prizes[0]?.id).toBe('front3');
      expect(result.totalAmount).toBe(4_000);
    });

    it('should handle ticket winning multiple prizes', () => {
      const ticket = createTicket('812547'); // matches front3 and last2
      const result = checkTicketPrizes(ticket, prizes);

      expect(result.prizes).toHaveLength(2);
      expect(result.totalAmount).toBe(4_000 + 2_000); // 6,000

      const prizeTypes = result.prizes.map(p => p.type);
      expect(prizeTypes).toContain('front3');
      expect(prizeTypes).toContain('last2');
    });

    it('should handle leading zeros correctly', () => {
      const ticket = createTicket('000047');
      const result = checkTicketPrizes(ticket, prizes);

      expect(result.prizes).toHaveLength(1);
      expect(result.prizes[0]?.id).toBe('last2');
      expect(result.totalAmount).toBe(2_000);
    });
  });

  describe('checkWalletPrizes', () => {
    it('should check empty wallet', () => {
      const wallet: Wallet = {
        userId: 'user1',
        tickets: [],
        balance: 1000,
      };

      const result = checkWalletPrizes(wallet, prizes);

      expect(result.totalWinnings).toBe(0);
      expect(result.winningTickets).toHaveLength(0);
      expect(result.losingTickets).toHaveLength(0);
    });

    it('should summarize wallet with mixed results', () => {
      const wallet: Wallet = {
        userId: 'user1',
        tickets: [
          createTicket('812519', 't1'), // wins 6,010,000
          createTicket('123447', 't2'), // wins 2,000
          createTicket('999999', 't3'), // loses
          createTicket('812000', 't4'), // wins 4,000
        ],
        balance: 1000,
      };

      const result = checkWalletPrizes(wallet, prizes);

      expect(result.totalWinnings).toBe(6_010_000 + 2_000 + 4_000); // 6,016,000
      expect(result.winningTickets).toHaveLength(3);
      expect(result.losingTickets).toHaveLength(1);
      expect(result.losingTickets[0]?.id).toBe('t3');
    });

    it('should handle duplicate winning numbers correctly', () => {
      const wallet: Wallet = {
        userId: 'user1',
        tickets: [
          createTicket('812519', 't1'), // wins 6,010,000
          createTicket('812519', 't2'), // wins 6,010,000 (duplicate)
          createTicket('812519', 't3'), // wins 6,010,000 (duplicate)
        ],
        balance: 1000,
      };

      const result = checkWalletPrizes(wallet, prizes);

      expect(result.totalWinnings).toBe(6_010_000 * 3); // 18,030,000
      expect(result.winningTickets).toHaveLength(3);
    });

    it('should create breakdown by prize type', () => {
      const wallet: Wallet = {
        userId: 'user1',
        tickets: [
          createTicket('812519', 't1'), // first + last2 + last3 + front3
          createTicket('812519', 't2'), // first + last2 + last3 + front3
          createTicket('123447', 't3'), // last2
          createTicket('999999', 't4'), // none
        ],
        balance: 1000,
      };

      const result = checkWalletPrizes(wallet, prizes);

      expect(result.breakdown).toBeDefined();
      expect(result.breakdown.first).toEqual({
        count: 2,
        totalAmount: 12_000_000,
      });
      expect(result.breakdown.last2).toEqual({
        count: 3, // 2 from 812519 + 1 from 123447
        totalAmount: 6_000,
      });
      expect(result.breakdown.last3).toEqual({
        count: 2,
        totalAmount: 8_000,
      });
      expect(result.breakdown.front3).toEqual({
        count: 2,
        totalAmount: 8_000,
      });
    });

    it('should handle all losing tickets', () => {
      const wallet: Wallet = {
        userId: 'user1',
        tickets: [
          createTicket('111111', 't1'),
          createTicket('222222', 't2'),
          createTicket('333333', 't3'),
        ],
        balance: 1000,
      };

      const result = checkWalletPrizes(wallet, prizes);

      expect(result.totalWinnings).toBe(0);
      expect(result.winningTickets).toHaveLength(0);
      expect(result.losingTickets).toHaveLength(3);
    });

    it('should handle all winning tickets', () => {
      const wallet: Wallet = {
        userId: 'user1',
        tickets: [
          createTicket('812519', 't1'),
          createTicket('123447', 't2'),
          createTicket('812000', 't3'),
        ],
        balance: 1000,
      };

      const result = checkWalletPrizes(wallet, prizes);

      expect(result.totalWinnings).toBeGreaterThan(0);
      expect(result.winningTickets).toHaveLength(3);
      expect(result.losingTickets).toHaveLength(0);
    });
  });

  describe('checkWalletPrizesOptimized', () => {
    it('should return same result as non-optimized version', () => {
      const wallet: Wallet = {
        userId: 'user1',
        tickets: [
          createTicket('812519', 't1'),
          createTicket('812519', 't2'), // duplicate
          createTicket('123447', 't3'),
          createTicket('999999', 't4'),
          createTicket('812000', 't5'),
        ],
        balance: 1000,
      };

      const normalResult = checkWalletPrizes(wallet, prizes);
      const optimizedResult = checkWalletPrizesOptimized(wallet, prizes);

      expect(optimizedResult.totalWinnings).toBe(normalResult.totalWinnings);
      expect(optimizedResult.winningTickets).toHaveLength(
        normalResult.winningTickets.length
      );
      expect(optimizedResult.losingTickets).toHaveLength(
        normalResult.losingTickets.length
      );

      // Breakdown should match
      expect(optimizedResult.breakdown).toEqual(normalResult.breakdown);
    });

    it('should handle large wallet efficiently', () => {
      // Create wallet with 1000 tickets (mix of duplicates and unique)
      const tickets: Ticket[] = [];

      // Add 500 tickets of number 812519 (winner)
      for (let i = 0; i < 500; i++) {
        tickets.push(createTicket('812519', `t_win_${i}`));
      }

      // Add 300 tickets of number 123447 (winner)
      for (let i = 0; i < 300; i++) {
        tickets.push(createTicket('123447', `t_win2_${i}`));
      }

      // Add 200 tickets of number 999999 (loser)
      for (let i = 0; i < 200; i++) {
        tickets.push(createTicket('999999', `t_lose_${i}`));
      }

      const wallet: Wallet = {
        userId: 'user1',
        tickets,
        balance: 1000,
      };

      const start = performance.now();
      const result = checkWalletPrizesOptimized(wallet, prizes);
      const end = performance.now();

      // Should complete in reasonable time (< 100ms for 1000 tickets)
      expect(end - start).toBeLessThan(100);

      // Verify correctness
      expect(result.winningTickets).toHaveLength(800);
      expect(result.losingTickets).toHaveLength(200);
      expect(result.breakdown.first?.count).toBe(500);
      expect(result.breakdown.last2?.count).toBe(800); // 500 + 300
    });

    it('should handle wallet with all unique numbers', () => {
      const tickets: Ticket[] = [];

      // Create 100 tickets with unique numbers
      for (let i = 0; i < 100; i++) {
        const number = String(i).padStart(6, '0'); // 000000, 000001, etc.
        tickets.push(createTicket(number, `t_${i}`));
      }

      const wallet: Wallet = {
        userId: 'user1',
        tickets,
        balance: 1000,
      };

      const normalResult = checkWalletPrizes(wallet, prizes);
      const optimizedResult = checkWalletPrizesOptimized(wallet, prizes);

      expect(optimizedResult.totalWinnings).toBe(normalResult.totalWinnings);
    });
  });
});