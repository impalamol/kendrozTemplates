/**
 * Order status vocabulary shared by the order list and order view pages.
 * The values are the ones BaseApi stores (see OrderLifecycle.cs); the API is what decides
 * which change is allowed, this file only decides how a status is worded and coloured.
 */

// Keep in step with OrderLifecycle.ReturnWindowDays in BaseApi. The API enforces the window;
// this copy only decides whether the "Return items" button is shown.
export const RETURN_WINDOW_DAYS = 7;

// Every status BaseApi's OrderLifecycle is known to produce, mapped to its i18n key.
const STATUS_KEYS: Record<string, string> = {
  orderplaced: 'buyOrder.status.orderPlaced',
  processing: 'buyOrder.status.processing',
  shipped: 'buyOrder.status.shipped',
  outfordelivery: 'buyOrder.status.outForDelivery',
  delivered: 'buyOrder.status.delivered',
  cancelled: 'buyOrder.status.cancelled',
  returnrequested: 'buyOrder.status.returnRequested',
  returnapproved: 'buyOrder.status.returnApproved',
  returnrejected: 'buyOrder.status.returnRejected',
  returned: 'buyOrder.status.returned',
  refund: 'buyOrder.status.refund',
  pending: 'buyOrder.status.pending',
  failed: 'buyOrder.status.failed',
  completed: 'buyOrder.status.completed',
};

/**
 * A known status (see STATUS_KEYS) returns its i18n KEY - render it with `| translate`. An
 * unrecognized one (a status this file does not know about yet) falls back to a spaced-out
 * version of the raw value ("ReturnRequested" -> "Return Requested"); `| translate` leaves that
 * unchanged since it is not a translation key.
 */
export function formatOrderStatus(status: string | undefined | null): string {
  const s = (status || '').trim();
  if (!s) return 'buyOrder.status.placed';
  const key = STATUS_KEYS[s.toLowerCase()];
  if (key) return key;
  return s.replace(/([a-z])([A-Z])/g, '$1 $2');
}

export function orderStatusClass(status: string | undefined | null): 'danger' | 'warning' | 'success' | 'info' {
  const s = (status || '').toLowerCase();
  if (s.includes('cancel') || s.includes('fail') || s.includes('reject')) return 'danger';
  // Checked before "deliver": "outfordelivery" is still on its way.
  if (s.includes('outfordelivery') || s.includes('shipped')) return 'info';
  if (s.includes('pending') || s.includes('process') || s.includes('request')) return 'warning';
  if (s.includes('deliver') || s.includes('complete') || s.includes('success') || s.includes('paid')) return 'success';
  return 'info';
}
