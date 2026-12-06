# YTD monthly-average correction
- [x] Apply the reporting cutoff month divisor to YTD charts and tables; preserve completed-year averages and weighted unit values.
- [x] Verify calculation tests and live Country Detail figures.

# Quota Utilization
- [x] Add official TARIC retrieval, stored snapshots, and quota calculations.
- [x] Add separate navigation tab with product comparisons and utilization history.
- [x] Verify official retrieval and desktop/mobile interactions; run calculation tests.

# Selected security findings
- [x] Restrict the six selected tables and expose only safe, bounded history summaries.
- [x] Verify database access and affected pages, then mark only the selected findings fixed.
# Türkiye Laminations & Cores Country Detail
- [ ] Verify and retrieve official TÜİK tariff-line imports for 85049013 and 85049017; keep broader HS 850490 figures separate until exact data is available.
- [ ] Enable exact-code selection and EUR calculations after verifying the source records.
- [ ] Complete historical HS 850490 coverage; blocked by UN Comtrade public request limits. Loaded official months remain available in EUR, with an incomplete-coverage warning.
- [x] Add isolated published-only storage, bounded refresh, and matching country detail tab.
- [x] Verify real data, filters, annual/monthly calculations, and desktop/mobile layout.
