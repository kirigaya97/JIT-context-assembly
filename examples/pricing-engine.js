/**
 * Pricing Engine — Sample module for testing test-gen.mjs
 *
 * This module calculates product prices with discounts, taxes, and shipping.
 * It has enough complexity to exercise the two-phase test generation pipeline:
 * - Pure functions with multiple code paths
 * - Edge cases (zero, negative, boundary values)
 * - Error handling (thrown errors)
 * - Object transformations
 * - Dependency on an external module (TAX_RATES)
 */

// ─── External dependency (should be mocked in tests) ────────────────
import { TAX_RATES, SHIPPING_TIERS } from './constants.js';

// ─── Expected test results documented below each function ───────────

/**
 * Calculate discount based on quantity tiers.
 *   1-9   → 0%
 *   10-49 → 5%
 *   50-99 → 10%
 *   100+  → 15%
 *
 * Expected:
 *   getDiscount(1)    → 0
 *   getDiscount(9)    → 0
 *   getDiscount(10)   → 0.05
 *   getDiscount(49)   → 0.05
 *   getDiscount(50)   → 0.10
 *   getDiscount(99)   → 0.10
 *   getDiscount(100)  → 0.15
 *   getDiscount(1000) → 0.15
 *   getDiscount(0)    → throws "Quantity must be positive"
 *   getDiscount(-5)   → throws "Quantity must be positive"
 */
export function getDiscount(quantity) {
    if (quantity <= 0) throw new Error('Quantity must be positive');
    if (quantity >= 100) return 0.15;
    if (quantity >= 50) return 0.10;
    if (quantity >= 10) return 0.05;
    return 0;
}

/**
 * Calculate the final price for a line item.
 *
 * Formula: unitPrice × quantity × (1 - discount)
 *
 * Expected:
 *   calculateSubtotal(10, 5)     → 50       (no discount for qty < 10)
 *   calculateSubtotal(10, 10)    → 95       (5% discount: 100 * 0.95)
 *   calculateSubtotal(10, 100)   → 850      (15% discount: 1000 * 0.85)
 *   calculateSubtotal(0, 5)      → 0        (free item)
 *   calculateSubtotal(10, 0)     → throws   (via getDiscount)
 *   calculateSubtotal(-5, 10)    → throws "Unit price cannot be negative"
 */
export function calculateSubtotal(unitPrice, quantity) {
    if (unitPrice < 0) throw new Error('Unit price cannot be negative');
    const discount = getDiscount(quantity);
    return unitPrice * quantity * (1 - discount);
}

/**
 * Apply tax to a subtotal based on region.
 * Uses TAX_RATES from constants.js (external dependency).
 *
 * Assuming TAX_RATES = { US: 0.08, EU: 0.21, UK: 0.20, AR: 0.21 }
 *
 * Expected:
 *   applyTax(100, 'US') → { subtotal: 100, tax: 8,   total: 108   }
 *   applyTax(100, 'EU') → { subtotal: 100, tax: 21,  total: 121   }
 *   applyTax(100, 'UK') → { subtotal: 100, tax: 20,  total: 120   }
 *   applyTax(0, 'US')   → { subtotal: 0,   tax: 0,   total: 0     }
 *   applyTax(100, 'XX') → throws "Unknown region: XX"
 */
export function applyTax(subtotal, region) {
    const rate = TAX_RATES[region];
    if (rate === undefined) throw new Error(`Unknown region: ${region}`);
    const tax = Math.round(subtotal * rate * 100) / 100;
    return { subtotal, tax, total: subtotal + tax };
}

/**
 * Calculate shipping cost based on weight tiers.
 * Uses SHIPPING_TIERS from constants.js (external dependency).
 *
 * Assuming SHIPPING_TIERS = [
 *   { maxKg: 1,    cost: 5   },
 *   { maxKg: 5,    cost: 10  },
 *   { maxKg: 20,   cost: 25  },
 *   { maxKg: Infinity, cost: 50 },
 * ]
 *
 * Expected:
 *   calculateShipping(0.5)  → 5    (tier 1)
 *   calculateShipping(1)    → 5    (exactly tier 1 boundary)
 *   calculateShipping(1.1)  → 10   (tier 2)
 *   calculateShipping(5)    → 10   (exactly tier 2 boundary)
 *   calculateShipping(20)   → 25   (exactly tier 3 boundary)
 *   calculateShipping(100)  → 50   (heavy parcel)
 *   calculateShipping(0)    → throws "Weight must be positive"
 *   calculateShipping(-1)   → throws "Weight must be positive"
 */
export function calculateShipping(weightKg) {
    if (weightKg <= 0) throw new Error('Weight must be positive');
    const tier = SHIPPING_TIERS.find(t => weightKg <= t.maxKg);
    return tier ? tier.cost : SHIPPING_TIERS[SHIPPING_TIERS.length - 1].cost;
}

/**
 * Build a complete invoice from an array of line items.
 *
 * Each item: { name, unitPrice, quantity, weightKg }
 *
 * Expected (with US region, TAX_RATES.US = 0.08):
 *   buildInvoice([], 'US')
 *     → { items: [], subtotal: 0, shipping: 0, tax: 0, total: 0 }
 *
 *   buildInvoice([{ name: 'Widget', unitPrice: 10, quantity: 5, weightKg: 2 }], 'US')
 *     → subtotal = 50, shipping = 10, taxable = 60, tax = 4.8, total = 64.8
 *
 *   buildInvoice([
 *     { name: 'A', unitPrice: 10, quantity: 100, weightKg: 0.5 },
 *     { name: 'B', unitPrice: 20, quantity: 1,   weightKg: 3   },
 *   ], 'EU')
 *     → subtotals: A=850, B=20 → combined=870
 *     → shipping: A=5 + B=10 = 15
 *     → taxable = 870 + 15 = 885
 *     → tax = 885 * 0.21 = 185.85
 *     → total = 885 + 185.85 = 1070.85
 */
export function buildInvoice(items, region) {
    if (!Array.isArray(items)) throw new Error('Items must be an array');

    const lineItems = items.map(item => {
        const subtotal = calculateSubtotal(item.unitPrice, item.quantity);
        const shipping = calculateShipping(item.weightKg);
        return { ...item, subtotal, shipping };
    });

    const subtotal = lineItems.reduce((sum, li) => sum + li.subtotal, 0);
    const shipping = lineItems.reduce((sum, li) => sum + li.shipping, 0);
    const taxable = subtotal + shipping;
    const taxResult = applyTax(taxable, region);

    return {
        items: lineItems,
        subtotal,
        shipping,
        tax: taxResult.tax,
        total: taxResult.total,
    };
}
