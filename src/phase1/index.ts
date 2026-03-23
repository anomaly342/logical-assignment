/**
 * Phase 1: Foundation
 *
 * In this phase, you'll implement:
 * 1. Number validation
 * 2. Pattern matching with wildcards
 */

import type { LotteryNumber } from "../types";

/**
 * Step 1.2: Validate lottery number
 *
 * Requirements:
 * - Must be exactly 6 digits
 * - Must contain only numeric characters
 * - Leading zeros are ALLOWED (e.g., "000001" is valid)
 *
 * @param number - The lottery number to validate
 * @returns true if valid, false otherwise
 *
 * @example
 * isValidLotteryNumber('812519') // true
 * isValidLotteryNumber('000001') // true
 * isValidLotteryNumber('12345')  // false (only 5 digits)
 * isValidLotteryNumber('abc123') // false (contains letters)
 * isValidLotteryNumber('1234567') // false (7 digits)
 */
export function isValidLotteryNumber(number: string): boolean {
	// TODO: Implement validation logic

	const regex = /^[0-9]{6}$/;
	return regex.test(number);
}

/**
 * Step 1.3: Check if a lottery number matches a prize pattern
 *
 * Pattern matching rules:
 * - '*' is a wildcard that matches any single digit
 * - Other characters must match exactly
 *
 * Examples:
 * - '812519' matches '812519' (exact match)
 * - '812547' matches '****47' (last 2 digits match)
 * - '812519' matches '***519' (last 3 digits match)
 * - '812000' matches '812***' (first 3 digits match)
 * - '999999' does NOT match '812519'
 *
 * @param number - The lottery number to check
 * @param pattern - The pattern to match against (may contain wildcards)
 * @returns true if the number matches the pattern
 *
 * @example
 * matchesPattern('812519', '812519') // true (exact)
 * matchesPattern('812547', '****47') // true (last 2)
 * matchesPattern('812519', '***519') // true (last 3)
 * matchesPattern('812000', '812***') // true (first 3)
 * matchesPattern('999999', '812519') // false
 * matchesPattern('000047', '****47') // true (leading zeros OK)
 */
export function matchesPattern(
	number: LotteryNumber,
	pattern: string,
): boolean {
	const arr = Array(6);

	for (let i = 0; i < 6; i++) {
		arr[i] = number.charAt(i);
	}

	const checker = Array(6);

	for (let i = 0; i < 6; i++) {
		if (pattern.charAt(i) === "*") {
			checker[i] = null;
		} else {
			checker[i] = pattern.charAt(i);
		}
	}

	for (let i = 0; i < 6; i++) {
		if (checker[i] === null) {
			continue;
		} else {
			if (checker[i] !== arr[i]) {
				return false;
			}
		}
	}

	return true;
}
