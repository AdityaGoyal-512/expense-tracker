# Expense Tracker

A small expense tracker built with JavaScript, React Native, and Expo. It stores expenses and the monthly budget on the device with AsyncStorage.

## Run it

1. Install Node.js (LTS) and the Expo Go app on your phone.
2. In this folder, run `npm install`.
3. Run `npx expo start`.
4. Scan the QR code with Expo Go. For a simulator, use the `a` or `i` shortcut in the Expo terminal.

## What the code does

- `App.js` contains the screen, form inputs, buttons, and app state. `useState` keeps the expense list, budget, form values, and loading flag. One `useEffect` reads saved data once. A second one saves only after that read finishes. This loading guard prevents startup state from replacing storage.
- An expense has a title, positive amount, selected category, unique ID, and automatic ISO date. The list sorts by date, and its edit and delete buttons change or remove an item. Editing keeps the expense's original date.
- `expenseUtils.js` holds small plain JavaScript functions for input validation, newest-first sorting, current-month and category totals, expense editing, and budget status.
- The summary calculates this month's spending by category, budget, remaining amount, and an over-budget warning. The empty state appears when there are no expenses.
- `tests/expenseUtils.test.mjs` checks the app's core rules using Node's built-in test runner. There is no backend or additional UI library.

## Checks

Run `npm run check` to test the expense rules and check Expo dependency versions. Run `npx expo-doctor` for the broader Expo project diagnostic.

## Interview questions and answers

1. **Why use React Native?** It lets JavaScript and React build native iOS and Android interfaces from a shared codebase.
2. **What is Expo Go?** It is a mobile app that loads a compatible Expo project during development without building a custom native app.
3. **What does `useState` do?** It stores values that can change and causes React to render again when they change.
4. **Why use `useEffect` here?** One effect loads saved data on startup, and another persists changes after loading is complete.
5. **Why is there a loading flag?** It prevents the initial empty state from being saved over data that has not finished loading yet.
6. **What is AsyncStorage?** It is a simple persistent key-value store for data kept locally on a device.
7. **How is the monthly total calculated?** Each expense date is compared to the current year and month, then matching amounts are added.
8. **How does input validation work?** The title is trimmed and must not be empty; the amount must parse to a finite number greater than zero.
9. **How does deletion work?** Each expense has an ID, and deleting it filters that ID out of the state array.
10. **Why test utility functions separately?** Small pure functions are easy to test with predictable inputs, which helps catch errors in business rules without rendering the full app.
