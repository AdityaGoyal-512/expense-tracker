# Expense Tracker

A simple React Native app for tracking expenses and a monthly budget. Built with JavaScript and Expo; data is saved locally on the device.

## Features

- Add expenses with a title, amount, category, and automatic date
- Edit or delete an expense; editing keeps its original date
- View this month's total and spending by category
- Set a monthly budget and see the remaining balance or an over-budget warning
- Save expenses and budget with AsyncStorage

## Run the app

**Requirements:** Node.js LTS and Expo Go on your iPhone or Android phone.

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go. To open a simulator, press `a` for Android or `i` for iOS in the Expo terminal.

## Project files

| File | Purpose |
| --- | --- |
| `App.js` | Screen layout, form interactions, app state, and AsyncStorage read/write effects |
| `expenseUtils.js` | Small functions for validation, sorting, monthly totals, budget status, and editing |
| `tests/expenseUtils.test.mjs` | Automated tests for the expense rules |
| `app.config.js` | Expo app name and platform settings |
| `package.json` | Dependencies and run/check scripts |

The save effect waits for the initial storage read to finish, so startup state does not overwrite saved data while it is loading. If stored data cannot be read, saving stays disabled for that session.

## Checks

```bash
npm run check
npx expo-doctor
```

`npm run check` runs the logic tests and checks Expo dependency versions. `expo-doctor` runs Expo project diagnostics.
