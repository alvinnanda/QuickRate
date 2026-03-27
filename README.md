# ⚡ QuickRate — Shipping Cost Calculator

A modern, glassmorphism-styled shipping cost calculator built with **React + Vite**. Instantly compare rates across Indonesian couriers (JNE, J&T, SiCepat) with smart recommendations.

## Features

- **Multi-Courier Comparison** — Calculate and compare shipping rates from JNE, J&T, and SiCepat in one view.
- **Smart Recommendation** — AI-weighted scoring (60% Price, 20% Speed, 10% Discount, 10% Rating) highlights the best option.
- **Volumetric Weight** — Automatically calculates volumetric weight and uses the higher value.
- **District-Level Search** — Autocomplete search powered by `idn-area-data` filtered to district (kecamatan) level.
- **Filtering** — Filter results by courier (dropdown) and service type (pills: Regular, Cargo, Same Day, etc).
- **Search History** — Persisted in localStorage with deduplication (max 10 entries), newest first.
- **Glassmorphism UI** — Sleek frosted-glass design with backdrop blur and floating sticky header.

## Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Framework  | React 19 + Vite 8                   |
| Styling    | Tailwind CSS 3                      |
| Data       | `idn-area-data` (Vite virtual module) |
| Testing    | Vitest + Testing Library + fast-check |

## Project Structure

```
src/
├── components/
│   ├── AutocompleteInput.jsx       # District search autocomplete
│   ├── ShippingCalculatorSection.jsx # Main container with header
│   ├── ShippingForm.jsx            # Origin, destination, weight form
│   ├── ShippingResults.jsx         # Results with filters & sorting
│   ├── ServiceCard.jsx             # Individual rate card
│   └── SearchHistory.jsx           # Persistent search history
├── utils/
│   ├── rateCalculator.js           # Rate calculation & recommendation
│   ├── volumetricCalculator.js     # Volumetric weight formula
│   ├── areaSearch.js               # Area search & filtering
│   ├── historyStorage.js           # localStorage history management
│   └── loadAreaData.js             # Loads area data via virtual module
├── data/
│   └── couriers.json               # Courier & service definitions
├── __tests__/
│   ├── rateCalculator.test.js
│   ├── areaSearch.test.js
│   └── historyStorage.test.js
├── App.jsx
└── main.jsx
```

## Getting Started

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Run tests
npm test

# Production build
npm run build
```

## License

Private project.
