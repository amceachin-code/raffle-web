# Raffle Web App

A web-based raffle application with California compliance features. Built with Next.js 14, TypeScript, and Tailwind CSS.

## Features

- **Three data import methods**: Manual entry, CSV upload, Google Drive
- **Reproducible results** with seeded PRNG (SplitMix64)
- **California Penal Code 320.5 compliance** documentation
- **Excel export** with 6 compliance sheets
- **Dark mode** support
- **Mobile responsive** design
- **Offline capable** (except Google Drive features)

## Quick Start

```bash
npm install
npm run dev
# Open http://localhost:3000
```

## Development

```bash
npm run dev           # Start dev server on port 3000
npm run build         # Production build
npm run start         # Start production server
npm run test          # Run tests
npm run test:watch    # Run tests in watch mode
npm run test:coverage # Coverage report
```

## Google Drive Setup (Optional)

The Google Drive integration allows importing participants and prizes directly from Google Drive or Google Sheets.

1. Create a project at [Google Cloud Console](https://console.cloud.google.com/)
2. Enable these APIs:
   - Google Drive API
   - Google Sheets API
   - Google Picker API
3. Configure OAuth consent screen (External, add scopes: `drive.readonly`, `spreadsheets.readonly`)
4. Create OAuth 2.0 credentials (Web application)
5. Add authorized JavaScript origins:
   - `http://localhost:3000` (development)
   - `https://your-domain.com` (production)
6. Create an API key (restrict to Google Picker API)
7. Copy `.env.example` to `.env.local` and add your credentials

## Deployment

### Vercel (Recommended)

```bash
vercel deploy
```

Add environment variables in the Vercel dashboard for Google Drive integration.

### Static Export

```bash
npm run build
# Deploy the .next/static folder to any static host
```

## Project Structure

```
raffle-web/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── layout.tsx          # Root layout with providers
│   │   ├── page.tsx            # Home (redirects to /raffle)
│   │   └── raffle/
│   │       └── page.tsx        # Main raffle application
│   │
│   ├── core/                   # Business logic (portable)
│   │   ├── random.ts           # SplitMix64 PRNG
│   │   ├── raffle.ts           # Raffle draw logic
│   │   ├── csv-parser.ts       # CSV parsing with validation
│   │   ├── excel-exporter.ts   # XLSX generation
│   │   ├── types.ts            # TypeScript interfaces
│   │   └── validation.ts       # Input validation
│   │
│   ├── components/
│   │   ├── ui/                 # Base UI components
│   │   ├── import/             # Data import components
│   │   ├── steps/              # Wizard step components
│   │   ├── raffle/             # Raffle-specific components
│   │   └── compliance/         # CA compliance components
│   │
│   ├── services/               # External API integrations
│   │   ├── google-drive.ts     # Google Drive API
│   │   └── google-sheets.ts    # Google Sheets API
│   │
│   ├── store/                  # State management
│   │   └── raffle-store.ts     # Zustand store
│   │
│   └── hooks/                  # Custom React hooks
│       ├── useGoogleDrive.ts   # Google Drive connection
│       └── useFileImport.ts    # File drag & drop
│
├── public/
│   └── sample-files/           # Sample CSV templates
│       ├── participants.csv
│       └── prizes.csv
│
├── tests/
│   ├── unit/                   # Unit tests
│   │   ├── core/               # Core logic tests
│   │   └── store/              # Store tests
│   ├── integration/            # Integration tests
│   └── fixtures/               # Test data
│
├── .env.example                # Environment template
├── jest.config.js              # Jest configuration
├── next.config.ts              # Next.js configuration
├── tailwind.config.ts          # Tailwind configuration
└── tsconfig.json               # TypeScript configuration
```

## Testing

The project includes comprehensive tests for core business logic.

### Coverage Summary

| File | Statements | Branches | Functions | Lines |
|------|-----------|----------|-----------|-------|
| All files | 89.02% | 82.71% | 91.15% | 89% |
| core/csv-parser.ts | 95.78% | 87.27% | 100% | 95.69% |
| core/raffle.ts | 89.77% | 83.33% | 94.44% | 89.41% |
| core/random.ts | 95.71% | 95% | 100% | 95.58% |
| core/validation.ts | 96.84% | 97.46% | 100% | 96.84% |

**Test Suites:** 5 passed | **Tests:** 251 passed

### Running Tests

```bash
# Run all tests
npm run test

# Run with coverage
npm run test:coverage

# Watch mode
npm run test:watch
```

## California Compliance

This application supports California Penal Code 320.5 compliance for nonprofit raffles:

- Organization information capture
- Event details and ticket pricing
- Prize value documentation
- Complete audit trail with timestamps
- Excel export with 6 compliance sheets:
  1. Winners - All draw results
  2. Participants - Complete participant list
  3. Prizes - All prizes with quantities
  4. Configuration - Seed, rules, timestamp
  5. Compliance - Organization and event info
  6. Audit Log - Complete operation history

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State**: Zustand with localStorage persistence
- **CSV Parsing**: PapaParse
- **Excel Export**: SheetJS (xlsx)
- **Google APIs**: Drive, Sheets, Picker
- **Testing**: Jest + Testing Library

## License

MIT
