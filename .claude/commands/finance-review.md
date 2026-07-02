# /finance-review

Run a Finance Space review.

## Scope

Inspect:

- `js/finanzen/`
- `js/finanzen-pro.js`
- `app/src/features/finanzen/`
- finance-related data schema
- import, category, validation, report, debt, and savings logic

## Finance Rules

- Finance is its own Space.
- Do not mix school, wardrobe, documents, or electrician logic into Finance.
- Money data must not be reset or silently altered.
- CSV import must validate and preserve user intent.
- Reports must not double-count.
- Category logic must be deterministic.

## Review Questions

1. Can user money data be lost?
2. Can imports duplicate or corrupt transactions?
3. Are numbers formatted consistently?
4. Are income/expense signs correct?
5. Are month filters and summaries correct?
6. Are sensitive values kept local unless explicit sync exists?
7. Are Finance UI actions clear?
8. Are tests/checks missing?

## Output

Return concrete findings, affected files, and safe fixes.
