# Grain Steel Trade Atlas

make it separate but more less similar for trade tab. However, trade tab focused on qty but it will be qty and price.

Please build the application as specified in the attached specification (PROJECT EU GOES IMPORT INTELLIGENCE (pasted).md).

Key requirements:
- Application name: EU GOES Import Intelligence
- Data source: Official Eurostat Comext dataset DS-045409 (EU trade since 1988 by HS2-4-6 and CN8). Both CN 72251100 and CN 72261100 combined for total GOES imports.
- Strictly import flow only (no exports, no non-Eurostat estimates).
- Metric tonnes (net mass kg / 1,000) and weighted average unit value in EUR/t (statistical value EUR / net mass tonnes).
- Dark navy blue columns for import volume on left Y-axis and red line for unit value (EUR/t) on right Y-axis.
- Dynamic factual analytical headlines per view based on actual data.
- The 13 analytical views/slides covering EU imports from Japan, China, China destination breakdown with Italy share %, South Korea, USA, Russia, Brazil, total Italy imports, and Italy imports from Japan, China, South Korea, Russia, and Brazil.
- Navigation: Overview, EU Imports by Origin, China Destination Analysis, Italy Import Analysis, Country Detail, Data Validation, and Monthly Report Generator.
- Editable PowerPoint (PptxGenJS), PDF, and Excel data export.
- Data validation page checking missing observations, confidentiality, and aggregate consistency.
- Start with Phase 1 live Eurostat connection and verification before building full views.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://grain-steel-trade-atlas.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/30ef6475-f7a0-468c-8599-e83482b29532).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
