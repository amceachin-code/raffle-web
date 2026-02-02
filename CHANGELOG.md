# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2025-02-01

### Added

#### Core Features
- **SplitMix64 PRNG**: Reproducible random number generation with 64-bit seeds
- **Raffle Draw Engine**: Fair drawing algorithm with Fisher-Yates shuffle
- **CSV Parser**: Robust parsing with validation for participants and prizes
- **Excel Exporter**: Full XLSX generation with 6 compliance sheets

#### Data Import Methods
- **Manual Entry**: Single-item forms for participants and prizes
- **Bulk Paste**: Copy/paste from spreadsheets (tab-separated)
- **CSV Upload**: Drag-and-drop file upload with validation
- **Google Drive**: OAuth integration with Google Drive and Sheets

#### User Interface
- **Step Wizard**: Guided flow (Participants → Prizes → Configure → Draw)
- **Dark Mode**: System preference detection with manual toggle
- **Responsive Design**: Mobile-optimized layouts
- **Animated Card Reveal**: CSS 3D flip animation for winner reveals
- **Progress Indicators**: Visual feedback during operations

#### Compliance Features
- **CA Penal Code 320.5**: Full California nonprofit raffle compliance
- **Organization Info**: Name, address, EIN, registration number
- **Event Details**: Date, location, ticket pricing
- **Audit Trail**: Complete operation logging with timestamps

#### State Management
- **Zustand Store**: Centralized state with TypeScript support
- **localStorage Persistence**: Auto-save and recovery
- **BigInt Serialization**: Proper handling of 64-bit seeds

#### Testing
- **251 Unit Tests**: Comprehensive coverage of core logic
- **89% Code Coverage**: High confidence in business logic
- **Test Fixtures**: Sample data for consistent testing

### Technical Details

- Built with Next.js 14 (App Router)
- TypeScript for type safety
- Tailwind CSS for styling
- Zustand for state management
- PapaParse for CSV processing
- SheetJS for Excel generation

### Known Limitations

- Google Drive requires proper OAuth setup in Google Cloud Console
- Store test coverage is lower (75%) due to UI interaction code
- Large datasets (10,000+ participants) may cause UI lag during import

### Migration Notes

This is the initial release. The web app provides equivalent functionality to the macOS Raffle app with the same PRNG algorithm, ensuring identical results given the same seed.
