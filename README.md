# Vaultly

Vaultly is a clean, privacy-first personal savings tracker built with vanilla HTML, CSS, and JavaScript. It helps users track income, expenses, savings goals, monthly progress, and spending patterns through a polished dark dashboard interface.

## Live Demo

[Open Vaultly](https://vaultly-wheat.vercel.app/)

## Overview

Vaultly is a simple local-first finance dashboard designed for students, beginners, and everyday users who want to monitor their money without using a complicated budgeting system. The app focuses on the essentials: recording transactions, reviewing balances, tracking a savings goal, checking monthly progress, and understanding expense patterns.

The project does not use a backend, database, account system, or external framework. All data is stored locally in the browser using `localStorage`, making Vaultly lightweight, private, and easy to run.

## Features

- Add income and expense transactions
- Categorize transactions by type
- View total balance, total income, and total expenses
- Track progress toward a savings goal
- Edit the savings target amount
- View monthly income, monthly expenses, net saved, and savings rate
- Search transactions by description, category, or type
- Filter transactions by all, income, or expenses
- Delete transactions
- View expense breakdown by category
- See total expenses and top spending category
- Hide or show financial values for privacy
- Responsive layout for desktop and mobile
- Data persistence through `localStorage`
- Clean dark dashboard UI with glass-style cards and accent colors

## Tech Stack

- HTML
- CSS
- JavaScript
- LocalStorage
- Vercel

No frameworks, build tools, backend services, or external chart libraries are required.

## Project Structure

```txt
Vaultly/
├── index.html
├── style.css
├── app.js
├── README.md
└── LICENSE
```

## How It Works

Vaultly stores transactions in the browser through `localStorage`. Each transaction includes a description, amount, date, type, and category. Whenever a user adds or deletes a transaction, changes the savings goal, searches the ledger, filters transactions, or toggles balance visibility, the dashboard re-renders and recalculates the displayed values.

The app calculates:

- Total income
- Total expenses
- Current balance
- Savings goal progress
- Remaining amount to reach the goal
- Monthly income
- Monthly expenses
- Monthly net savings
- Monthly savings rate
- Expense totals grouped by category
- Top spending category

## Privacy

Vaultly is local-first. Transaction data stays in the user's browser and is not sent to a server. The app does not require sign-up, authentication, or cloud storage.

Vaultly also includes a Hide Balances feature that blurs financial values across the dashboard. This is useful when sharing a screen, recording a demo, or using the app in public.

## Current Version

Vaultly v1.2 includes:

- Dashboard metrics
- Add and delete transactions
- Local transaction persistence
- Savings goal tracking
- Editable goal target
- Monthly summary
- Transaction search
- Transaction filters
- Expense breakdown
- Responsive mobile layout
- Balance privacy mode

## Future Improvements

Possible future features include:

- Edit transactions
- Budget limits per category
- Multiple savings goals
- Export transactions as CSV or JSON
- Import backup data
- Monthly charts
- Light mode
- Reset demo data option
- Improved accessibility testing

## Getting Started

Clone the repository:

```bash
git clone https://github.com/AK-Lmn/Vaultly.git
```

Open the project folder:

```bash
cd Vaultly
```

Open `index.html` directly in a browser, or use a local development server such as the VS Code Live Server extension.

## Deployment

Vaultly can be deployed easily on static hosting platforms such as Vercel, Netlify, or GitHub Pages because it only uses HTML, CSS, and JavaScript.

## Purpose

Vaultly was built as a personal frontend project to practice dashboard UI design, responsive layouts, local state management, DOM rendering, form validation, filtering, search behavior, and financial data visualization using vanilla JavaScript.

## Author

Built by [AK-Lmn](https://github.com/AK-Lmn).

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.
