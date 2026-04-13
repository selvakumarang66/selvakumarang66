# Farm Money Tracker - PRD

## Overview
A free mobile app for farm income and expense tracking. Helps farmers track spending, identify waste, calculate fixed/recurring expenses, and discover savings opportunities.

## Features

### 1. Dashboard
- Net balance (income - expenses)
- Total income and total expenses
- Weekly fixed & random expenses breakdown
- Monthly fixed & random expenses breakdown
- Potential savings calculator (10%, 20%, 30% reduction in random expenses)

### 2. Add Expense
- Date input (YYYY-MM-DD)
- Category dropdown (13 categories)
- Amount in INR (₹)
- Fixed/Random expense type toggle (auto-set based on category)
- Notes field
- Save button

### 3. Add Income
- Date input (YYYY-MM-DD)
- Income source dropdown (5 sources)
- Amount in INR (₹)
- Notes field
- Save button

### 4. Reports
- Income vs Expense comparison bar chart
- Fixed vs Random expense split bar
- Weekly expenses by category
- Monthly expenses by category
- All-time category spending with progress bars

### 5. Insights
- Highest spending category highlight
- Waste alerts (when random categories exceed 10% of total)
- Savings potential (10%, 20%, 30% cuts)
- Spending breakdown with percentages
- Money-saving tips for farming

## Expense Categories
- Salary for Murthy, Salary for Military
- Labour for weeding/ploughing/lining/maintenance
- EB bill, Fertilisers, Labour for spray
- Tea and snacks, Petrol for vehicle, Diesel for machineries, Others

## Income Sources
- Investment from Jayanthi Selvakumaran
- Sale of agricultural products
- Lease for arecanut/coconut trees
- Others

## Tech Stack
- **Frontend**: React Native (Expo Router, tabs navigation)
- **Backend**: FastAPI (Python)
- **Database**: MongoDB (local, free)
- **Currency**: INR (₹)
- **Auth**: None (single user app)

## API Endpoints
- GET/POST /api/expenses, DELETE /api/expenses/{id}
- GET/POST /api/incomes, DELETE /api/incomes/{id}
- GET /api/dashboard
- GET /api/reports
- GET /api/insights
- GET /api/categories
