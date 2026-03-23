/**
 * Phase 2: Purchase System
 *
 * In this phase, you'll implement:
 * 1. Basic purchase with duplicate limit
 * 2. Transaction history tracking
 * 3. Object flattening utility
 */

import { isValidLotteryNumber } from "../phase1/index.ts";
import type {
	PurchaseRequest,
	PurchaseResult,
	Transaction,
	Wallet,
} from "../types";
import { generateId } from "../utils/helper.ts";

/**
 * Step 2.1: Purchase lottery tickets
 *
 * Requirements:
 * 1. Validate all numbers (use isValidLotteryNumber)
 * 2. Check duplicate limit: max 6 tickets per number
 *    - Count BOTH existing tickets in wallet AND new purchase
 * 3. Check wallet balance (total cost = numbers.length * pricePerTicket)
 * 4. If all checks pass:
 *    - Create tickets
 *    - Deduct balance
 *    - Add tickets to wallet
 * 5. Operation must be atomic (all or nothing)
 *
 * @param wallet - User's wallet (will be modified in place)
 * @param request - Purchase request details
 * @returns Purchase result with success status and tickets or error
 *
 * @example
 * const wallet = { userId: '1', tickets: [], balance: 1000 };
 * purchaseTickets(wallet, {
 *   userId: '1',
 *   numbers: ['123456'],
 *   pricePerTicket: 80
 * });
 * // Returns: { success: true, tickets: [...] }
 * // wallet.balance is now 920
 * // wallet.tickets has 1 ticket
 */
export function purchaseTickets(
	wallet: Wallet,
	request: PurchaseRequest,
): PurchaseResult {
	const { tickets, balance } = wallet;
	const { userId, numbers, pricePerTicket } = request;
	const errors: string[] = [];
	const isValidated = numbers.every((e) => {
		if (isValidLotteryNumber(e)) {
			return true;
		} else {
			errors.push(e);
			return false;
		}
	});

	if (!isValidated) {
		return { success: false, error: errors.toString() };
	}

	const ticketNumbers = tickets.map((e) => e.number);
	const combinedArr = numbers.concat(ticketNumbers);
	const numberArr = combinedArr.map((e) => Number(e));
	const obj: { [key: number]: number } = {};
	let isExceed = false;
	let errorNumber: string = "";

	numberArr.forEach((e) => {
		if (obj[e]) {
			obj[e] = obj[e] + 1;
			if (obj[e] > 6) {
				isExceed = true;
				errorNumber = e.toString();
			}
		} else {
			obj[e] = 1;
		}
	});

	if (isExceed) {
		return { success: false, error: errorNumber };
	}

	const expense = pricePerTicket * numbers.length;

	if (expense > balance) {
		return { success: false };
	}

	wallet.balance = wallet.balance - expense;
	wallet.tickets = wallet.tickets.concat(
		numbers.map((e) => {
			return {
				id: generateId(),
				number: e,
				userId: userId,
				status: "active",
				purchaseDate: new Date(),
			};
		}),
	);

	return { success: true, tickets: wallet.tickets };
}

purchaseTickets(
	{ userId: "1", tickets: [], balance: 1000 },
	{
		userId: "user1",
		numbers: Array(7).fill("123456"),
		pricePerTicket: 80,
	},
);
/**
 * Step 2.2: Get transaction history with filters
 *
 * @param transactions - Array of all transactions
 * @param userId - User ID to filter by
 * @param filters - Optional filters
 * @returns Filtered transactions
 */
export function getTransactionHistory(
	transactions: Transaction[],
	userId: string,
	filters?: {
		type?: Transaction["type"];
		fromDate?: Date;
		toDate?: Date;
	},
): Transaction[] {
	let tempTransaction = transactions;

	tempTransaction = transactions.filter((e) => e.userId === userId);
	if (filters) {
		if (filters.type) {
			tempTransaction = tempTransaction.filter((e) => e.type === filters.type);
		}

		if (filters.fromDate) {
			tempTransaction = tempTransaction.filter(
				(e) => e.timestamp > filters.fromDate!,
			);
		}

		if (filters.toDate) {
			tempTransaction = tempTransaction.filter(
				(e) => e.timestamp < filters.toDate!,
			);
		}
	}

	return tempTransaction;
}

/**
 * Step 2.3: Flatten nested object
 *
 * Convert nested object structure to flat key-value pairs
 * using dot notation for nested keys.
 *
 * Rules:
 * - Nested objects: flatten with dot notation
 * - Arrays: keep as-is (don't flatten)
 * - Empty objects: keep as-is
 * - null/undefined: keep as-is
 *
 * @param obj - Object to flatten
 * @param prefix - Current key prefix (used in recursion)
 * @returns Flattened object
 *
 * @example
 * flattenObject({
 *   name: 'John',
 *   address: {
 *     city: 'Bangkok',
 *     code: 10310
 *   }
 * })
 * // Returns: {
 * //   name: 'John',
 * //   'address.city': 'Bangkok',
 * //   'address.code': 10310
 * // }
 *
 * flattenObject({
 *   items: [1, 2, 3],
 *   meta: { empty: {} }
 * })
 * // Returns: {
 * //   items: [1, 2, 3],  // array kept as-is
 * //   'meta.empty': {}   // empty object kept
 * // }
 */
export function flattenObject(
	obj: Record<string, any>,
	prefix: string = "",
): Record<string, any> {
	throw new Error("Not implemented");
}
