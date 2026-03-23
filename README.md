# Lottery System - Technical Interview

## Welcome

Welcome to the technical interview! You'll be building a lottery system from scratch, progressing through 4 interconnected phases.

**Total Time:** 90 minutes  
**Format:** Live coding with interviewer  
**Language:** TypeScript

---

## Overview

You'll build a lottery system with these capabilities:

- [x] Purchase lottery tickets (max 6 per number)
- [x] Check prizes (supports multiple prize types: first prize, last 2/3 digits, etc.)
- [x] Claim winnings (with cash denominations)
- [x] Track transaction history

---

## Phases

### Phase 1: Foundation (20 mins)

- Data modeling & types
- Number validation
- Pattern matching (wildcard support)

### Phase 2: Purchase System (25 mins)

- Basic purchase with validation
- Transaction tracking
- Flatten nested objects

### Phase 3: Prize Checking (25 mins)

- Check individual tickets
- Wallet summary
- Optimization

### Phase 4: Prize Distribution (20 mins)

- Calculate change (denominations)
- Bulk claim with constraints

---

## Getting Started

### Prerequisites

- Node.js 20+
- bun or pnpm or npm

### Installation

```bash
# Install dependencies
bun install

# Run tests (all should fail initially)
bun test

# Run specific phase
bun run test:phase1
bun run test:phase2
bun run test:phase3
bun run test:phase4
```

---

## Project Structure

```
src/
├── types/index.ts          # Type definitions (some provided)
├── phase1/index.ts         # Phase 1: Foundation
├── phase2/index.ts         # Phase 2: Purchase
├── phase3/index.ts         # Phase 3: Prize Checking
├── phase4/index.ts         # Phase 4: Distribution
└── utils/helpers.ts        # Optional helpers

tests/
├── phase1.test.ts          # Test cases for Phase 1
├── phase2.test.ts          # Test cases for Phase 2
├── phase3.test.ts          # Test cases for Phase 3
└── phase4.test.ts          # Test cases for Phase 4

assets/
└── test-data/              # Sample data for testing
```

---

## ✅ What We're Looking For

### Code Quality

- Clean, readable TypeScript
- Proper type safety
- Good naming conventions
- Modular structure

### Problem Solving

- Logical thinking
- Edge case handling
- Optimization awareness

### Communication

- Explain your approach
- Ask clarifying questions
- Discuss trade-offs

---

## 💡 Tips

1. **Read the tests first** - they'll tell you what needs to be done
2. **Start simple** - make it work, then optimize
3. **Ask questions** - clarify when unsure
4. **Think out loud** - explain your reasoning
5. **Test as you go** - run tests frequently

---

## ⚠️ Important Notes

- Don't worry about perfection - we want to see your thinking process
- If stuck for more than 5 minutes, ask for a hint
- Time management matters - skip ahead if a section takes too long
- Some tests may fail initially - focus on core logic first

---

## 🤝 During the Interview

This is a **collaborative session**, not an exam. We want to see:

- How you approach problems
- How you handle complexity
- How you communicate technical ideas
- How you learn and adapt

Good luck! 🍀
