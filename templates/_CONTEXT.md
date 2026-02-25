# 📁 src/lib/calculadora

## Purpose
Import cost calculation engine and volumetric calculator. Processes the cost matrix (CIF, taxes, customs duties, operational expenses) with support for dynamic fields and dual output (real vs client-facing).

## Files
| File | Description |
|---|---|
| `engine.js` | Core logic: calculates CIF, taxable base, applies duties/taxes on correct bases. Supports active/inactive items and value overrides for client output |
| `defaults.js` | Default cost concept matrix (freight, BAF, insurance, duties 12.6%, tax 3%, VAT 21%, etc.) with category, type, and calculation base |
| `volumetric.js` | Given a box size and container type, calculates maximum box count and validates weight |

## Relations
- **Uses**: `src/lib/constants.js` (container types, states)
- **Used by**: `src/hooks/useCostCalculator.js`, `src/app/containers/[id]/costs/page.js`

## Key Details
- The engine is pure (no side effects) — receives inputs, returns results
- Calculation bases are chained: FOB → CIF → Taxable Base → Total
- Client output allows per-field override (`client_value`, `client_active`, `client_label`)
- Volumetric calc does not consider box rotation (simple calculation)

<!-- MANUAL:START -->
Note: IIBB tax uses CABA rate (3%). For clients in other provinces, adjust manually.
<!-- MANUAL:END -->
