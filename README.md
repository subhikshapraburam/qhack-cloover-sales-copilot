# EnergyFlow Mobile CRM

A phone-friendly web app for energy-product teams. It starts with a spoken welcome message, supports sign-in or account creation, stores editable inventory data per user, and maintains a simple customer database.

## Features

- Welcome message with browser voice playback
- Sign in for previously saved users on the same device
- Account creation with:
  - Name
  - Organisation
  - Multiple product selection
  - Inventory availability and timeline per selected product
- Editable inventory saved as user data in `localStorage`
- Customer database with:
  - Randomly generated customer token ID
  - Customer address
  - Product interested in

## Run

Open [index.html](/Users/udbhav/Documents/New%20project/index.html) in a mobile or desktop browser.

## Storage

This prototype uses browser `localStorage`, so data is saved locally on the device and browser where the app is opened.

## Notes

- Voice playback uses the Web Speech API and may require user interaction on some mobile browsers before speech starts.
- There is no backend or cloud sync in this version.
