/**
 * Type definitions for Lottery System
 * 
 * TODO: Complete and extend these types as needed
 */

// Lottery number is a 6-digit string
export type LotteryNumber = string;

// Prize types available in the system
export type PrizeType = 'first' | 'last2' | 'last3' | 'front3';

// Prize configuration
export type Prize = {
  id: string;
  type: PrizeType;
  pattern: string; // e.g., "812519" or "****47"
  amount: number;
  description?: string;
};

// Ticket status
export type TicketStatus = 'active' | 'claimed' | 'expired';

// Lottery ticket
export type Ticket = {
  id: string;
  number: LotteryNumber;
  userId: string;
  purchaseDate: Date;
  status: TicketStatus;
};

// User wallet containing tickets and balance
export type Wallet = {
  userId: string;
  tickets: Ticket[];
  balance: number;
};

// Purchase request
export type PurchaseRequest = {
  userId: string;
  numbers: string[];
  pricePerTicket: number;
};

// Purchase result
export type PurchaseResult = {
  success: boolean;
  tickets?: Ticket[];
  error?: string;
};

// Transaction types
export type TransactionType = 'purchase' | 'claim_prize' | 'refund';

// Transaction record
export type Transaction = {
  id: string;
  userId: string;
  type: TransactionType;
  amount: number;
  tickets: string[]; // ticket IDs
  timestamp: Date;
  metadata?: Record<string, any>;
};

// Winning result for a single ticket
export type WinningResult = {
  ticket: Ticket;
  prizes: Prize[];
  totalAmount: number;
};

// Wallet winnings summary
export type WalletWinningsSummary = {
  totalWinnings: number;
  winningTickets: WinningResult[];
  losingTickets: Ticket[];
  breakdown: {
    [prizeType: string]: {
      count: number;
      totalAmount: number;
    };
  };
};

// Cash breakdown by denomination
export type CashBreakdown = Record<number, number>;

// Cash register for managing available denominations
export type CashRegister = {
  available: CashBreakdown;
  dispensed: CashBreakdown;
};

// Claim result
export type ClaimResult = {
  success: boolean;
  amount?: number;
  breakdown?: CashBreakdown;
  error?: string;
};