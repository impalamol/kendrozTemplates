// Product stock as the storefront shows it. BaseApi keeps TrackStock / StockQty / LowStockThreshold on
// every Product row (a variant has its own); a product that is not tracked sells without a limit.
// The API refuses to add more than is in stock (Cart/CartQuantityUpdate) and checks again at checkout.

export type StockState = 'InStock' | 'LowStock' | 'OutOfStock' | 'NotTracked';

export interface StockInfo {
    state: StockState;
    /** Units that can still be bought, or null when there is no limit. */
    available: number | null;
    /** Nothing can be bought. */
    soldOut: boolean;
    /** Short text for the page ("" when there is nothing to say). */
    label: string;
}

interface StockFields {
    trackStock?: boolean | null;
    stockQty?: number | null;
    lowStockThreshold?: number | null;
}

export function stockOf(product: StockFields | null | undefined): StockInfo {
    if (!product?.trackStock) return { state: 'NotTracked', available: null, soldOut: false, label: '' };
    const qty = Math.max(0, Math.floor(Number(product.stockQty) || 0));
    const low = Math.max(0, Number(product.lowStockThreshold ?? 5));
    if (qty <= 0) return { state: 'OutOfStock', available: 0, soldOut: true, label: 'products.stock.outOfStock' };
    if (qty <= low) return { state: 'LowStock', available: qty, soldOut: false, label: 'products.stock.lowStock' };
    return { state: 'InStock', available: qty, soldOut: false, label: 'products.stock.inStock' };
}

/** Highest quantity the customer may pick (null = no limit). */
export function maxQty(product: StockFields | null | undefined): number | null {
    return stockOf(product).available;
}
