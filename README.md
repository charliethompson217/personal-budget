# Budget Planner & Projection App

A comprehensive personal finance planning tool that helps you visualize your financial future. Track multiple accounts, manage recurring income and expenses, plan savings goals, and see detailed projections of your account balances over time.

## Features

### Account Management

- Create and manage multiple financial accounts (checking, savings, investment accounts, etc.)
- Set starting balances and color-code accounts for easy visualization
- Track all accounts separately with individual balance projections

### Income Tracking

- Add recurring income sources with flexible frequencies:
  - Weekly
  - Biweekly
  - Monthly
  - Semi-monthly (two specific days per month)
- Specify exact payment days
- Adjust for business days (skip weekends/holidays)
- Assign income to specific accounts

### Expense Management

- Track both one-time and recurring expenses
- Multiple frequency options:
  - Weekly, biweekly, monthly, semi-monthly
  - Custom "every X days" scheduling
- Set start and end dates for time-limited expenses
- Categorize expenses by account

### Savings & Funds

- **Percentage-based savings**: Automatically save a percentage of your surplus
- **Fixed amount savings**: Set regular contributions to savings accounts
- **Goal-based savings**: Plan for specific targets with deadline tracking
  - App calculates required per-paycheck savings to reach your goal
  - Option to stop automatically when goal is reached
- **Savings Funds**: Track separate "virtual" savings buckets (emergency fund, vacation fund, etc.)
- Transfer between source and destination accounts

### Financial Projections

- Visual chart showing projected account balances up to 12 months ahead
- Daily balance calculations based on all scheduled transactions
- Separate tracking for regular accounts and savings funds
- Color-coded visualization for easy identification
- Annual income, expense, and surplus calculations

## Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- npm
- AWS account (for deployment)

### Installation

```bash
# Clone the repository
git clone https://github.com/charliethompson217/personal-budget
cd budget

# Install dependencies
npm install
```

### Development

Run the app locally with hot-reload:

```bash
npm run dev
```

This starts the Vite development server. Open your browser to the URL shown in the terminal (typically `http://localhost:5173`).

### Build

Build the production-ready app:

```bash
npm run build
```

The built files will be in the `dist/` directory.

### Deployment

Deploy to AWS using SST:

```bash
# First time setup - configure AWS credentials if needed
npm run deploy
```

To remove the deployed resources:

```bash
npm run remove
```

### Other Commands

```bash
# Lint code
npm run lint

# Format code with Prettier
npm run format

# Preview production build locally
npm run preview
```

## How It Works

### Data Storage

All budget data is stored in the browser using **localStorage**:

- `budget-accounts` - Account definitions and starting balances
- `budget-incomes` - Income sources
- `budget-expenses` - Expense items
- `budget-savings` - Savings plans and funds

This means:

- ✅ No backend server required
- ✅ Data persists between sessions
- ✅ Works offline
- ⚠️ Data is device-specific (not synced across devices)
- ⚠️ Clearing browser data will reset your budget

### Projection Calculations

1. **Transaction Generation**: The app generates all future transactions based on:
   - Recurring income on specified dates
   - Recurring and one-time expenses
   - Calculated savings transfers

2. **Date Calculations**: Smart date handling including:
   - Business day adjustments (skip weekends)
   - Multiple frequency patterns
   - Custom "every X days" scheduling
   - Semi-monthly (two specific days per month)

3. **Balance Tracking**:
   - Starts with each account's starting balance
   - Applies transactions chronologically
   - Tracks regular accounts and savings funds separately
   - Generates daily snapshots for chart visualization

4. **Savings Calculations**:
   - **Percentage**: `(Annual Surplus ÷ Pay Periods) × (Percentage ÷ 100)`
   - **Goal-based**: `Goal Amount ÷ Number of Pay Periods Until Goal Date`
   - **Fixed**: Direct transfer on specified schedule

### Annual Metrics

- **Annual Income**: Sum of all income × occurrences per year
- **Annual Expenses**: Sum of recurring expenses × occurrences per year
- **Annual Surplus**: Annual Income - Annual Expenses

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE.txt) file for details.

## Contributing

This is a work in progress personal project, but suggestions and improvements are welcome!

---

**Built with ❤️ by Charlie** 
