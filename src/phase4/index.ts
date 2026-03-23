/**
 * Phase 4: Prize Distribution
 * 
 * In this phase, you'll implement:
 * 1. Calculate change (denominations breakdown)
 * 2. Claim prizes with denomination constraints
 */

import type {
  Wallet,
  Ticket,
  Prize,
  CashBreakdown,
  CashRegister,
  ClaimResult,
} from '../types';

/**
 * Available denominations in Thai Baht
 */
export const DENOMINATIONS = [1000, 500, 100, 50, 20, 10, 5, 2, 1];

/**
 * Step 4.1: Calculate change using greedy algorithm
 * 
 * Break down an amount into denominations using the greedy approach:
 * - Start with the largest denomination
 * - Use as many as possible
 * - Move to next smaller denomination
 * - Repeat until amount is 0
 * 
 * @param amount - Amount to break down
 * @returns Object with denomination counts
 * 
 * @example
 * calculateChange(1035)
 * // Returns: { 1000: 1, 20: 1, 10: 1, 5: 1 }
 * 
 * calculateChange(47)
 * // Returns: { 20: 2, 5: 1, 2: 1 }
 * 
 * calculateChange(0)
 * // Returns: {}
 * 
 * calculateChange(6_012_035)
 * // Returns: { 1000: 6012, 20: 1, 10: 1, 5: 1 }
 */
export function calculateChange(amount: number): CashBreakdown {
  // TODO: Implement greedy algorithm
  throw new Error('Not implemented');
}

/**
 * Step 4.2: Claim prize for a single ticket
 * 
 * Process:
 * 1. Find ticket in wallet
 * 2. Check if ticket has won any prizes
 * 3. Calculate total winnings
 * 4. Calculate cash breakdown
 * 5. Update ticket status to 'claimed'
 * 6. Add winnings to wallet balance
 * 
 * @param wallet - User's wallet (will be modified)
 * @param ticketId - ID of ticket to claim
 * @param prizes - Array of prize configurations
 * @returns Claim result with amount and breakdown
 * 
 * @example
 * claimPrize(wallet, 't1', prizes)
 * // Returns: { 
 * //   success: true, 
 * //   amount: 6010000, 
 * //   breakdown: { 1000: 6010 } 
 * // }
 * 
 * claimPrize(wallet, 'invalid_id', prizes)
 * // Returns: { success: false, error: 'Ticket not found' }
 * 
 * claimPrize(wallet, 'losing_ticket_id', prizes)
 * // Returns: { success: false, error: 'Ticket did not win any prize' }
 */
export function claimPrize(
  wallet: Wallet,
  ticketId: string,
  prizes: Prize[]
): ClaimResult {
  // TODO: Implement claim logic
  throw new Error('Not implemented');
}

/**
 * Step 4.3: Claim multiple prizes with denomination constraints
 * 
 * Advanced version that checks if cash register has enough denominations.
 * 
 * Process:
 * 1. Calculate total winnings from all tickets
 * 2. Calculate required breakdown
 * 3. Check if cash register has sufficient denominations
 * 4. If yes:
 *    - Update cash register (deduct dispensed)
 *    - Update all ticket statuses
 *    - Add to wallet balance
 * 5. If no:
 *    - Return error (insufficient denominations)
 * 
 * Note: This is a simplified version. In reality, the greedy algorithm
 * may not always work when denominations are limited. Consider discussing
 * alternative approaches (dynamic programming, backtracking).
 * 
 * @param wallet - User's wallet
 * @param ticketIds - Array of ticket IDs to claim
 * @param prizes - Prize configurations
 * @param cashRegister - Available denominations
 * @returns Claim result
 * 
 * @example
 * const cashRegister = {
 *   available: { 1000: 100, 500: 50, 100: 100, ... },
 *   dispensed: {}
 * };
 * 
 * claimMultiplePrizes(wallet, ['t1', 't2'], prizes, cashRegister)
 * // If enough denominations:
 * // Returns: { success: true, totalAmount: ..., breakdown: ... }
 * // cashRegister.available is updated
 * // cashRegister.dispensed shows what was given
 * 
 * // If insufficient:
 * // Returns: { success: false, error: 'Insufficient denominations' }
 */
export function claimMultiplePrizes(
  wallet: Wallet,
  ticketIds: string[],
  prizes: Prize[],
  cashRegister: CashRegister
): ClaimResult & { totalAmount?: number } {
  // TODO: Implement with constraints
  throw new Error('Not implemented');
}