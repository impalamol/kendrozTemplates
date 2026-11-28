import { maxQty, stockOf } from './stock';

// The label is a translation key (products.stock.*); the page fills in {{qty}} from available.
describe('stockOf', () => {
    it('has no limit and nothing to say for a product that is not tracked', () => {
        expect(stockOf({ trackStock: false, stockQty: 0 })).toEqual({ state: 'NotTracked', available: null, soldOut: false, label: '' });
        expect(stockOf(undefined).state).toBe('NotTracked');
        expect(maxQty({})).toBeNull();
    });

    it('is out of stock at 0 (or below, when oversold)', () => {
        expect(stockOf({ trackStock: true, stockQty: 0 })).toEqual({ state: 'OutOfStock', available: 0, soldOut: true, label: 'products.stock.outOfStock' });
        expect(stockOf({ trackStock: true, stockQty: -2 }).available).toBe(0);
    });

    it('is low on stock ("Only N left") at or below the low-stock level, in stock above it', () => {
        expect(stockOf({ trackStock: true, stockQty: 3, lowStockThreshold: 5 })).toEqual({ state: 'LowStock', available: 3, soldOut: false, label: 'products.stock.lowStock' });
        expect(stockOf({ trackStock: true, stockQty: 5, lowStockThreshold: 5 }).state).toBe('LowStock');
        expect(stockOf({ trackStock: true, stockQty: 6, lowStockThreshold: 5 })).toEqual({ state: 'InStock', available: 6, soldOut: false, label: 'products.stock.inStock' });
        expect(maxQty({ trackStock: true, stockQty: 9 })).toBe(9);
    });
});
