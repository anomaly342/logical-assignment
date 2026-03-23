/**
 * Phase 3: Prize Checking
 *
 * In this phase, you'll implement:
 * 1. Check if a ticket wins prizes
 * 2. Calculate total winnings for entire wallet
 * 3. Optimize for large number of tickets
 */

import { matchesPattern } from "../phase1/index.ts";
import type {
	Prize,
	Ticket,
	Wallet,
	WalletWinningsSummary,
	WinningResult,
} from "../types";

/**
 * Step 3.1: Check which prizes a ticket wins
 *
 * A ticket can win MULTIPLE prizes if its number matches multiple patterns.
 * For example, '812519' matches:
 * - First prize (812519)
 * - Last 2 (****19 or ****47, depends on config)
 * - Last 3 (***519)
 * - Front 3 (812***)
 *
 * @param ticket - The lottery ticket to check
 * @param prizes - Array of prize configurations
 * @returns Winning result with matched prizes and total amount
 *
 * @example
 * const prizes = [
 *   { id: 'p1', type: 'first', pattern: '812519', amount: 6000000 },
 *   { id: 'p2', type: 'last2', pattern: '****47', amount: 2000 },
 * ];
 *
 * checkTicketPrizes(ticket('812519'), prizes)
 * // Returns: { ticket, prizes: [p1], totalAmount: 6000000 }
 *
 * checkTicketPrizes(ticket('123447'), prizes)
 * // Returns: { ticket, prizes: [p2], totalAmount: 2000 }
 *
 * checkTicketPrizes(ticket('999999'), prizes)
 * // Returns: { ticket, prizes: [], totalAmount: 0 }
 */
export function checkTicketPrizes(
	ticket: Ticket,
	prizes: Prize[],
): WinningResult {
	const returnPrizes: Prize[] = [];
	let totalAmount = 0;
	prizes.forEach((e) => {
		if (matchesPattern(ticket.number, e.pattern)) {
			returnPrizes.push({
				id: e.id,
				type: e.type,
				amount: e.amount,
				pattern: e.pattern,
			});

			totalAmount += e.amount;
		}
	});

	return { prizes: returnPrizes, ticket: ticket, totalAmount: totalAmount };
}

/**
 * Step 3.2: Calculate total winnings for entire wallet
 *
 * Check all tickets in the wallet and provide a comprehensive summary:
 * - Total winnings across all tickets
 * - List of winning tickets with their prizes
 * - List of losing tickets
 * - Breakdown by prize type (count and total amount per type)
 *
 * Important: Handle duplicate numbers correctly!
 * If wallet has 2 tickets with the same winning number,
 * both should be counted as winning.
 *
 * @param wallet - User's wallet containing tickets
 * @param prizes - Array of prize configurations
 * @returns Comprehensive winnings summary
 *
 * @example
 * const wallet = {
 *   userId: 'user1',
 *   tickets: [
 *     { id: 't1', number: '812519', ... }, // wins 6,008,000
 *     { id: 't2', number: '812519', ... }, // wins 6,008,000 (duplicate)
 *     { id: 't3', number: '123447', ... }, // wins 2,000
 *     { id: 't4', number: '999999', ... }, // loses
 *   ],
 *   balance: 1000,
 * };
 *
 * checkWalletPrizes(wallet, prizes)
 * // Returns: {
 * //   totalWinnings: 12,018,000,
 * //   winningTickets: [t1Result, t2Result, t3Result],
 * //   losingTickets: [t4],
 * //   breakdown: {
 * //     first: { count: 2, totalAmount: 12,016,000 },
 * //     last2: { count: 3, totalAmount: 6,000 },
 * //     ...
 * //   }
 * // }
 */
export function checkWalletPrizes(
	wallet: Wallet,
	prizes: Prize[],
): WalletWinningsSummary {
	const { userId, tickets, balance } = wallet;
	const returnObject: WalletWinningsSummary = {
		totalWinnings: 0,
		winningTickets: [],
		losingTickets: [],
		breakdown: {},
	};

	tickets.forEach((ticket) => {
		const result = checkTicketPrizes(ticket, prizes);

		if (result.prizes.length !== 0) {
			returnObject.winningTickets.push(result);
			returnObject.totalWinnings += result.totalAmount;

			result.prizes.forEach((prize) => {
				const entry = returnObject.breakdown[prize.type];

				if (entry !== undefined) {
					entry.count++;
					entry.totalAmount += result.totalAmount;
				} else {
					returnObject.breakdown[prize.type] = {
						count: 1,
						totalAmount: result.totalAmount,
					};
				}
			});
		} else {
			returnObject.losingTickets.push(ticket);
		}
	});

	return returnObject;
	throw new Error("Not implemented");
}

/**
 * Step 3.3: Optimized version for large wallets
 *
 * Optimize the prize checking for wallets with many tickets.
 *
 * Strategy ideas:
 * 1. Group tickets by number first (reduce duplicate checks)
 * 2. Cache pattern matching results
 * 3. Pre-compute which patterns match which numbers
 *
 * For a wallet with 10,000 tickets:
 * - Naive: O(n * m) where n=tickets, m=prizes
 * - Optimized: O(unique_numbers * m + n)
 *
 * @param wallet - User's wallet containing tickets
 * @param prizes - Array of prize configurations
 * @returns Same result as checkWalletPrizes, but faster
 */
export function checkWalletPrizesOptimized(
	wallet: Wallet,
	prizes: Prize[],
): WalletWinningsSummary {
	throw new Error("Not implemented");
}
