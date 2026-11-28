import { PageBreadcrumbComponent } from '../../../../components/page-breadcrumb/page-breadcrumb.component';
import { Component, OnInit, inject, effect, untracked, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FormBuilder, FormGroup } from '@angular/forms';
import { BuyOrder, OrderDetail, ProductReview } from '../../../../core/model';
import { ActivatedRoute, Router } from '@angular/router';
import { BuyOrdersService, ShipmentInfo } from '../buyOrders.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { BuyOrderStore } from '../buyOrders.store';
import { ProductStore } from '../../products/products.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';
import { OrderDetailStore } from '../../../user/orderDetails/orderDetails.store';
import { extractApiErrorMessage } from '../../../../shared/apiError';
import { RETURN_WINDOW_DAYS, formatOrderStatus, orderStatusClass } from '../orderStatus';
import { OrderReviewsService, ReviewMedia, REVIEW_MEDIA_LIMITS, isVideoMedia, mediaExtension, parseReviewMedia } from '../orderReviews.service';
import { environment } from '../../../../../environments/environment';
import { TranslateService } from '@ngx-translate/core';

declare var Razorpay: any;

/** One refund of the order with its calculation - see BaseApi Utilities/RefundCalculation.cs (RefundRecord). */
export interface CustomerRefund {
    id: string;
    date: string;
    kind: string;
    items: { name?: string; qty: number; itemAmount?: number; couponShare?: number; tax?: number; refundable: number }[];
    itemsAmount: number;
    shippingRefund: number;
    grossAmount: number;
    deductions: { type: string; amount: number; note?: string | null }[];
    totalDeductions: number;
    refundableAmount: number;
    actualAmount: number;
    retainedAmount: number;
    reference?: string | null;
}

export interface TrackStep {
    label: string;
    state: 'done' | 'current' | 'pending' | 'failed';
}

// Same behavior as Angular's TitleCasePipe, without needing it injected (it has no providedIn: 'root',
// and the dropdown options built here are plain data, not template-pipe usage).
function titleCase(value: string): string {
    return (value || '').replace(/\w\S*/g, word => word[0].toUpperCase() + word.slice(1).toLowerCase());
}

// The normal path of an order; the stored value has no spaces (see OrderLifecycle in BaseApi).
// `label` is an i18n key - render it with `| translate`.
const ORDER_FLOW = [
    { key: 'orderplaced', label: 'buyOrder.status.orderPlaced' },
    { key: 'processing', label: 'buyOrder.status.processing' },
    { key: 'shipped', label: 'buyOrder.status.shipped' },
    { key: 'outfordelivery', label: 'buyOrder.status.outForDelivery' },
    { key: 'delivered', label: 'buyOrder.status.delivered' },
];

/** How many units of a product are at one status, e.g. 2 x "ReturnRequested". */
export interface StatusCount {
    status: string;
    qty: number;
}

/** One ordered product: its unit rows, the quantities per status, and what can still be returned. */
export interface OrderItemGroup {
    key: string;
    name: string;
    first: OrderDetail;
    lines: OrderDetail[];
    orderedQty: number;
    returnableQty: number;
    /** Units already in a return (requested, approved, refunded or rejected). */
    inReturnQty: number;
    returnableLines: OrderDetail[];
    statusCounts: StatusCount[];
    hasReturn: boolean;
    totalAmount: number;
    /** GST charged on these units (the sum of their TotalGst). */
    gstAmount: number;
    /** The coupon discount on these units (the sum of their CouponDiscount). */
    couponAmount: number;
    /** The GST charged, e.g. { rate: 18, label: "CGST 9% + SGST 9%" } or { rate: 18, label: "IGST 18%" }; null when none. */
    gst: { rate: number; label: string } | null;
    /** The latest return request on this product, for its reason/comment/date. */
    lastReturn: OrderDetail | null;
}

type GstLine = Pick<OrderDetail, 'igst' | 'sgst' | 'cgst' | 'totalGstPer' | 'igstAmount' | 'sgstAmount' | 'cgstAmount' | 'totalGst'>;

/**
 * The taxes an order line was actually charged, from its stored amounts: CGST + SGST (delivered in the store's state)
 * or IGST (another state) - checkout charges one or the other. A line with only a GST total (older orders) is "GST".
 */
export function lineTaxes(line: GstLine): { name: string; rate: number; amount: number }[] {
    const parts = [
        { name: 'CGST', rate: Number(line.cgst) || 0, amount: Number(line.cgstAmount) || 0 },
        { name: 'SGST', rate: Number(line.sgst) || 0, amount: Number(line.sgstAmount) || 0 },
        { name: 'IGST', rate: Number(line.igst) || 0, amount: Number(line.igstAmount) || 0 },
    ].filter(p => p.amount > 0);
    if (parts.length) return parts;
    const total = Number(line.totalGst) || 0;
    const rate = Number(line.totalGstPer) || 0;
    return total > 0 ? [{ name: 'GST', rate, amount: total }] : [];
}

/** What an order line was charged, as one label - "CGST 9% + SGST 9%" or "IGST 18%" - and its total rate; null when none. */
export function gstRateOf(line: GstLine): { rate: number; label: string } | null {
    const parts = lineTaxes(line);
    if (!parts.length) return null;
    return {
        rate: parts.reduce((s, p) => s + p.rate, 0),
        label: parts.map(p => p.rate > 0 ? `${p.name} ${p.rate}%` : p.name).join(' + '),
    };
}

/**
 * The order's GST for the summary, the same way as the cart: ONE row per tax (CGST, SGST, IGST) with the order's
 * amount of it. The rate is shown when every line has the same one ("CGST (9%)"); mixed rates show just the name.
 */
export function gstSummaryRows(lines: GstLine[]): { label: string; amount: number }[] {
    const order = ['CGST', 'SGST', 'IGST', 'GST'];
    const byName = new Map<string, { rates: Set<number>; amount: number }>();
    for (const part of lines.flatMap(lineTaxes)) {
        const row = byName.get(part.name) ?? { rates: new Set<number>(), amount: 0 };
        row.rates.add(part.rate);
        row.amount += part.amount;
        byName.set(part.name, row);
    }
    return [...byName.entries()]
        .sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0]))
        .map(([name, r]) => {
            const rate = r.rates.size === 1 ? [...r.rates][0] : 0;
            return { label: rate > 0 ? `${name} (${rate}%)` : name, amount: r.amount };
        });
}

/** GST an order line was charged: its TotalGst, else its IGST + SGST + CGST amounts. */
export function lineGstAmount(line: Pick<OrderDetail, 'totalGst' | 'igstAmount' | 'sgstAmount' | 'cgstAmount'>): number {
    return Number(line.totalGst) || (Number(line.igstAmount) || 0) + (Number(line.sgstAmount) || 0) + (Number(line.cgstAmount) || 0);
}

const RETURN_LINE_STATUSES = ['returnrequested', 'returned', 'returnrejected', 'refund'];

const DELIVERED_ORDER_STATUSES = ['delivered', 'returnrequested', 'returnrejected', 'returned'];

// A line's real status - mirrors OrderLifecycle.EffectiveLineStatus in BaseApi. An order set to
// Delivered from the admin edit form kept its lines at OrderPlaced/Processing/(any admin enum
// value); on a delivered order every line not in a return, refunded or cancelled was delivered.
// A line at "Refund" that was never sent back (IsRefund is set when a return is requested) on an order that
// never reached the customer got there with its cancelled order - moving a cancelled order to Refund moves its
// lines too. It is a cancelled unit, not a return: no "Refund" chip or "Return reason" on it (for an unpaid COD
// order there was no refund at all).
function isCancelledOrderLine(line: OrderDetail, orderStatus?: string): boolean {
    return (line.orderStatus || '').trim().toLowerCase() === 'refund' && !line.isRefund
        && ['cancelled', 'refund'].includes((orderStatus || '').trim().toLowerCase());
}

export function lineStatus(line: OrderDetail, orderStatus?: string): string {
    if (isCancelledOrderLine(line, orderStatus)) return 'cancelled';
    const own = (line.orderStatus || '').trim().toLowerCase();
    const order = (orderStatus || '').trim().toLowerCase();
    const settled = RETURN_LINE_STATUSES.includes(own) || own === 'cancelled';
    return !settled && DELIVERED_ORDER_STATUSES.includes(order) ? 'delivered' : (own || order);
}

// The status to show for a line, in its stored spelling (e.g. "Delivered", "ReturnRequested").
function lineStatusLabel(line: OrderDetail, orderStatus?: string): string {
    if (isCancelledOrderLine(line, orderStatus)) return 'Cancelled';
    return lineStatus(line, orderStatus) === 'delivered' ? 'Delivered' : (line.orderStatus || orderStatus || '');
}

// Mirrors the API's RefundableAmount.
export function refundableAmount(line: OrderDetail): number {
    return (line.totalAmount || 0) - (line.couponDiscount || 0) + (line.totalGst || 0);
}

// Same key as the API's ProductKey: the same product at the same price.
export function groupOrderItems(lines: OrderDetail[], orderStatus?: string): OrderItemGroup[] {
    const groups = new Map<string, OrderItemGroup>();
    for (const line of [...lines].sort((a, b) => (a.id ?? 0) - (b.id ?? 0))) {
        const key = `${(line.productId || line.name || '').trim()}|${line.salePrice ?? ''}`;
        let group = groups.get(key);
        if (!group) {
            group = {
                key, name: line.name || '', first: line, lines: [], orderedQty: 0, returnableQty: 0, inReturnQty: 0,
                returnableLines: [], statusCounts: [], hasReturn: false, totalAmount: 0, gstAmount: 0, couponAmount: 0,
                gst: gstRateOf(line), lastReturn: null,
            };
            groups.set(key, group);
        }

        const qty = Math.max(1, line.qty || 1);
        const status = lineStatus(line, orderStatus);
        group.lines.push(line);
        group.orderedQty += qty;
        group.totalAmount += line.totalAmount || (line.salePrice || 0) * qty;
        group.gstAmount += lineGstAmount(line);
        group.couponAmount += Number(line.couponDiscount) || 0;

        if (status === 'delivered') {
            group.returnableQty += qty;
            group.returnableLines.push(line);
        }
        if (RETURN_LINE_STATUSES.includes(status)) {
            group.inReturnQty += qty;
            group.hasReturn = true;
            if (!group.lastReturn || new Date(line.returnRequestDate || 0) >= new Date(group.lastReturn.returnRequestDate || 0)) {
                group.lastReturn = line;
            }
        }

        const label = lineStatusLabel(line, orderStatus);
        const count = group.statusCounts.find(c => c.status.toLowerCase() === label.toLowerCase());
        if (count) count.qty += qty; else group.statusCounts.push({ status: label, qty });
    }
    for (const group of groups.values()) group.totalAmount = Math.round(group.totalAmount * 100) / 100;
    return [...groups.values()];
}

export class BuyOrdersBaseViewComponent extends BaseViewComponent<BuyOrder> {
    override navigatePath = 'buyOrders';

    override stepsData = ['buyOrders.form_detail.fields.Step1'];
    readonly store = inject(BuyOrderStore);
    readonly orderDetailStore = inject(OrderDetailStore);
    private readonly productStore = inject(ProductStore);
    private readonly orderReviewsService = inject(OrderReviewsService);
    protected readonly translate = inject(TranslateService);
    // Which order the OrderDetail list currently holds, so one view instance
    // never fetches the same order's items twice.
    private orderItemsKey = '';

    get orderItems(): OrderDetail[] {
        return this.orderDetailStore.list.entities();
    }

    constructor(
        public buyOrdersService: BuyOrdersService
    ) {
        super(buyOrdersService);
        this.setStore(this.store);

        effect(() => {
            if (!this.viewId) return;

            // The stores are app-wide and keep whatever was loaded last, so ignore
            // their content until it is the order this route actually asked for.
            let order: BuyOrder | undefined;
            if (isNaN(Number(this.viewId))) {
                // buyOrders/ORD26000005 is resolved through the list store.
                order = this.store.list.dataStatus() === 'Loaded' ? this.store.list.entities()[0] : undefined;
                if (order?.orderId !== this.viewId) return;
                this.item = order;
            } else {
                const data = this.store.item.value();
                if (this.store.item.dataStatus() !== 'loaded' || String(data?.id) !== this.viewId) return;
                order = data;
            }

            untracked(() => {
                this.loadOrderItems(order!.id!);
                this.loadReviews(order!);
                this.loadShipment(order!.id!);
            });
        });
    }

    // Read-only tracking info for this order, if the admin has booked a shipment yet.
    shipment: ShipmentInfo | null = null;

    private loadShipment(orderId: number): void {
        this.buyOrdersService.getShipmentForOrder(orderId).subscribe({
            next: (s) => { this.shipment = s; },
            error: () => { this.shipment = null; }
        });
    }
    createForm(id: string, isDialog: boolean = false) {
        this.viewId = id;
        this.isDialog = isDialog;

        if (id) {
            // The list lives in a root store, so drop any previous order's items
            // before this order's own load can start.
            this.orderDetailStore.clearList();
            this.getData(id);
        }


    }

    // Accepts the numeric id (buyOrders/1) or the order number (buyOrders/ORD26000005).
    override getData(id: string): void {
        if (isNaN(Number(id))) {
            this.store.getItemByOrderId(id);
        } else {
            super.getData(id);
        }
    }

    loadOrderItems(orderId: number) {
        const key = String(orderId);
        if (this.orderItemsKey === key) return;
        this.orderItemsKey = key;

        // OrderDetail.OrderId holds the BuyOrder's numeric id as a string.
        this.orderDetailStore.clearList();
        this.orderDetailStore.setListSearch({ OrderId: key });
        this.orderDetailStore.loadList({});
    }

    statusClass = orderStatusClass;
    statusText = formatOrderStatus;

    // ---------- order tracking ----------

    private get status(): string {
        return (this.item?.orderStatus || '').trim().toLowerCase();
    }

    // The customer's own return, as opposed to a cancelled order that is being refunded:
    // both end in the "Refund" status, so the sent-back lines / the note tell them apart.
    private get isReturnOrder(): boolean {
        return this.orderItems.some(i => i.isRefund)
            || (this.item?.refundNotes || '').toLowerCase().startsWith('return');
    }

    get trackSteps(): TrackStep[] {
        const s = this.status;
        const flowIndex = ORDER_FLOW.findIndex(f => f.key === s);

        // Normal fulfilment: placed -> processing -> shipped -> out for delivery -> delivered
        if (flowIndex >= 0) {
            return ORDER_FLOW.map((f, i) => ({
                label: f.label,
                state: s === 'delivered' || i < flowIndex ? 'done' : i === flowIndex ? 'current' : 'pending',
            }));
        }

        // A cancelled order shows a refund only if it was paid - mirrors OrderLifecycle.CanStaffMove in BaseApi.
        const refund = this.isReturnOrder || this.wasPaid ? this.refundStep() : [];

        if (s === 'cancelled') {
            return [{ label: 'buyOrder.status.orderPlaced', state: 'done' }, { label: 'buyOrder.status.cancelled', state: 'failed' }, ...refund];
        }

        const start: TrackStep[] = [{ label: 'buyOrder.status.orderPlaced', state: 'done' }, { label: 'buyOrder.status.delivered', state: 'done' }];
        if (s === 'returnrequested') {
            return [...start, { label: 'buyOrder.status.returnRequested', state: 'current' }, { label: 'buyOrder.status.returnApproved', state: 'pending' }, { label: 'buyOrder.status.refund', state: 'pending' }];
        }
        if (s === 'returnrejected') {
            return [...start, { label: 'buyOrder.status.returnRequested', state: 'done' }, { label: 'buyOrder.status.returnRejected', state: 'failed' }];
        }
        if (s === 'returned') {
            return [...start, { label: 'buyOrder.status.returnRequested', state: 'done' }, { label: 'buyOrder.status.returnApproved', state: 'done' }, { label: 'buyOrder.status.refund', state: 'pending' }];
        }
        if (s === 'refund') {
            return this.isReturnOrder
                ? [...start, { label: 'buyOrder.status.returnRequested', state: 'done' }, { label: 'buyOrder.status.returnApproved', state: 'done' }, ...(refund.length ? refund : [{ label: 'buyOrder.status.refund', state: 'current' as const }])]
                : [{ label: 'buyOrder.status.orderPlaced', state: 'done' }, { label: 'buyOrder.status.cancelled', state: 'failed' }, ...refund];
        }

        // A status this page does not know yet: show it rather than a misleading progress bar (formatOrderStatus
        // returns its spaced-out raw spelling here, not a key, since the status itself is unrecognized).
        return [{ label: 'buyOrder.status.orderPlaced', state: 'done' }, { label: formatOrderStatus(this.item?.orderStatus), state: 'current' }];
    }

    // The money has gone back: staff set the payment to Refunded (the page shows its label, so check both),
    // or the refund itself is marked done.
    get isPaymentRefunded(): boolean {
        const norm = (s?: string) => (s || '').trim().toLowerCase();
        return norm(this.item?.paymentStatus).startsWith('refund')
            || norm(this.item?.paymentStatusLabel).startsWith('refund')
            || ['completed', 'refunded'].includes(norm(this.item?.refundStatus));
    }

    // The customer's money was received: Completed, or already Refunded. A COD order cancelled before delivery
    // (or an online payment that never went through) was not - there is nothing to refund.
    // Mirrors OrderLifecycle.WasPaid in BaseApi.
    get wasPaid(): boolean {
        return (this.item?.paymentStatus || '').trim().toLowerCase() === 'completed' || this.isPaymentRefunded;
    }

    // Cancelled (or moved on to "Refund" before the API stopped that for unpaid orders) without having been paid.
    get isCancelledUnpaid(): boolean {
        const cancelled = this.status === 'cancelled' || (this.status === 'refund' && !this.isReturnOrder);
        return cancelled && !this.wasPaid;
    }

    // Refund details: for a return, or a cancelled order that was paid.
    get showRefundInfo(): boolean {
        return !!this.item?.refundStatus && !this.isCancelledUnpaid;
    }

    // How each refund was worked out (BuyOrder.RefundDetails, a JSON list written by the API's refund steps):
    // items, shipping, the charges kept back with their reasons, and the amount paid back. Parsed once per value.
    private refundsSource: string | null | undefined = undefined;
    private refundsCache: CustomerRefund[] = [];
    /** What was actually paid back over all refunds of the order.*/
    get totalRefunded(): number {
        return Math.round(this.refunds.reduce((sum, r) => sum + (Number(r.actualAmount) || 0), 0) * 100) / 100;
    }

    get refunds(): CustomerRefund[] {
        const json = (this.item as { refundDetails?: string | null } | undefined)?.refundDetails;
        if (json !== this.refundsSource) {
            this.refundsSource = json;
            try {
                const list = json ? JSON.parse(json) : [];
                // Missing arrays read as empty, so incomplete data cannot break the order page.
                this.refundsCache = (Array.isArray(list) ? list : []).filter((r: any) => r && typeof r === 'object')
                    .map((r: any) => ({ ...r, items: Array.isArray(r.items) ? r.items : [], deductions: Array.isArray(r.deductions) ? r.deductions : [] }));
            } catch {
                this.refundsCache = [];
            }
        }
        return this.refundsCache;
    }

    private refundStep(): TrackStep[] {
        if (this.isPaymentRefunded) return [{ label: 'buyOrder.status.refund', state: 'done' }];
        const refundStatus = (this.item?.refundStatus || '').toLowerCase();
        if (!refundStatus || refundStatus === 'rejected') return [];
        return [{ label: 'buyOrder.status.refund', state: refundStatus === 'completed' ? 'done' : 'current' }];
    }

    // ---------- what the customer can do ----------

    get canCancel(): boolean {
        return this.status === 'orderplaced' || this.status === 'processing';
    }

    // ---------- items, one row per product ----------
    // Every unit is its own OrderDetail row (Qty 1; older orders may have one row with Qty > 1), and a
    // return moves individual units to ReturnRequested. The page shows one row per product with the
    // ordered quantity and how many units are at each status.

    get itemGroups(): OrderItemGroup[] {
        const lines = this.orderItems;
        if (lines !== this.groupsSource) {
            this.groupsSource = lines;
            this.groupsCache = groupOrderItems(lines, this.item?.orderStatus);
            this.gstRowsCache = gstSummaryRows(lines);
        }
        return this.groupsCache;
    }

    /**
     * The order's GST for the summary, like the cart: one row per tax - "CGST (9%)" + "SGST (9%)", or "IGST (18%)".
     * Empty for an order whose lines carry no GST detail - the summary then shows the order's total as one "GST" row.
     */
    get gstRows(): { label: string; amount: number }[] {
        void this.itemGroups; // keeps the cache in step with the lines
        return this.gstRowsCache;
    }
    private gstRowsCache: { label: string; amount: number }[] = [];

    /** What GST was charged on: the subtotal less the coupon discount (shipping carries no GST). */
    get taxableAmount(): number {
        return Math.max((Number(this.item?.subTotalAmount) || 0) - (Number(this.item?.couponAmount) || 0), 0);
    }
    private groupsSource: OrderDetail[] | null = null;
    private groupsCache: OrderItemGroup[] = [];

    // When the order reached the customer, worked out like the API's DeliveredOn: deliveredDate once
    // set; before that (an order marked Delivered from the admin edit form) the order's last update,
    // which is that edit.
    get returnDeadline(): Date | null {
        if (!this.itemGroups.some(g => g.lines.some(l => lineStatus(l, this.item?.orderStatus) === 'delivered'))
            && !this.item?.deliveredDate) return null;
        const deliveredOn = this.item?.deliveredDate ?? this.item?.updateDate ?? this.item?.createDate;
        if (!deliveredOn) return null;
        const deadline = new Date(deliveredOn);
        deadline.setDate(deadline.getDate() + RETURN_WINDOW_DAYS);
        return deadline;
    }

    get returnWindowOpen(): boolean {
        const deadline = this.returnDeadline;
        return !!deadline && Date.now() <= deadline.getTime();
    }

    canReturnGroup(group: OrderItemGroup): boolean {
        return this.returnWindowOpen && group.returnableQty > 0;
    }

    get canReturn(): boolean {
        return this.returnWindowOpen && this.itemGroups.some(g => g.returnableQty > 0);
    }

    get returnWindowClosed(): boolean {
        const deadline = this.returnDeadline;
        return !!deadline && Date.now() > deadline.getTime() && this.itemGroups.some(g => g.returnableQty > 0);
    }

    get returnInReview(): boolean {
        return this.orderItems.some(l => lineStatus(l, this.item?.orderStatus) === 'returnrequested');
    }

    get isPaidOnline(): boolean {
        return (this.item?.paymentStatus || '').toLowerCase() === 'completed';
    }

    // ---------- retry payment ----------
    // Cancelling/dismissing Razorpay's widget during checkout (or the payment simply failing)
    // still leaves the order created (Pending payment) - this lets the customer pick that
    // same order back up and pay for it instead of it being stuck unpaid forever.
    // Only an unpaid payment (Pending/Processing/Failed) can be retried: a Refunded or Completed one is
    // settled, and a cancelled order - "Cancelled", or "Refund" once its refund is processed - is not payable.
    // Mirrors OrderLifecycle.CanPayOnline in BaseApi, the check that counts.
    get canRetryPayment(): boolean {
        return (this.item?.paymentMethod || '').toLowerCase() === 'razorpay'
            && ['pending', 'processing', 'failed'].includes((this.item?.paymentStatus || '').trim().toLowerCase())
            && !this.isPaymentRefunded
            && this.status !== 'cancelled'
            && this.status !== 'refund';
    }

    isProcessingPayment = false;
    paymentError = '';
    private razorpayScriptPromise: Promise<void> | null = null;
    private readonly inBrowser = isPlatformBrowser(inject(PLATFORM_ID));

    // ---------- invoice ----------
    // BuyOrder/GenerateInvoicePdf: the customer's own order only (the API checks that).
    invoiceBusy = false;

    downloadInvoice(): void {
        const order = this.item;
        if (!order?.id || this.invoiceBusy || !this.inBrowser) return;
        this.invoiceBusy = true;
        this.buyOrdersService.downloadInvoice(order.id).subscribe({
            next: (fileData: any) => {
                this.invoiceBusy = false;
                const blob = new Blob([fileData], { type: 'application/pdf' });
                const url = window.URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = `Invoice_${order.orderId || order.id}.pdf`;
                link.click();
                window.URL.revokeObjectURL(url);
            },
            error: () => {
                this.invoiceBusy = false;
                this.messageService.add({
                    severity: 'error', summary: this.translate.instant('buyOrder.errors.downloadFailed'),
                    detail: this.translate.instant('buyOrder.errors.couldNotDownloadInvoice'),
                });
            },
        });
    }

    retryPayment(): void {
        if (this.isProcessingPayment || !this.item?.id) return;
        this.startRazorpayPayment(this.item);
    }

    private loadRazorpayCheckoutScript(): Promise<void> {
        if (!this.inBrowser) return Promise.reject(new Error('Not running in a browser'));
        if (typeof Razorpay !== 'undefined') return Promise.resolve();
        if (this.razorpayScriptPromise) return this.razorpayScriptPromise;

        this.razorpayScriptPromise = new Promise<void>((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.async = true;

            // A blocked/hung request (ad-blocker, flaky network) never fires onload *or*
            // onerror, so without this the button is stuck on "Processing..." forever.
            const timeoutId = setTimeout(() => {
                this.razorpayScriptPromise = null;
                reject(new Error('Timed out loading the Razorpay checkout script'));
            }, 15000);

            script.onload = () => {
                clearTimeout(timeoutId);
                resolve();
            };
            script.onerror = () => {
                clearTimeout(timeoutId);
                this.razorpayScriptPromise = null;
                reject(new Error('Failed to load the Razorpay checkout script'));
            };
            document.body.appendChild(script);
        });
        return this.razorpayScriptPromise;
    }

    private startRazorpayPayment(order: BuyOrder): void {
        if (!order?.id) return;
        this.isProcessingPayment = true;
        this.paymentError = '';

        this.buyOrdersService.initiateRazorpay(order.id).subscribe({
            next: (data: any) => {
                this.loadRazorpayCheckoutScript().then(() => {
                    const options = {
                        key: data.key,
                        amount: data.amount,
                        currency: data.currency,
                        name: data.name || 'Order Payment',
                        ...(data.image ? { image: data.image } : {}),
                        order_id: data.orderId,
                        prefill: {
                            email: data.prefill?.email,
                            contact: data.prefill?.contact
                        },
                        handler: (response: any) => this.verifyPayment(order, response),
                        modal: {
                            ondismiss: () => {
                                this.isProcessingPayment = false;
                                this.paymentError = this.translate.instant('buyOrder.errors.paymentCancelled');
                            }
                        }
                    };

                    const rzp = new Razorpay(options);
                    rzp.on('payment.failed', (response: any) => {
                        this.isProcessingPayment = false;
                        this.paymentError = response?.error?.description || this.translate.instant('buyOrder.errors.paymentFailed');
                    });
                    rzp.open();
                }).catch(() => {
                    this.isProcessingPayment = false;
                    this.paymentError = this.translate.instant('buyOrder.errors.couldNotLoadGateway');
                });
            },
            error: (err: any) => {
                this.isProcessingPayment = false;
                this.paymentError = extractApiErrorMessage(err, this.translate.instant('buyOrder.errors.couldNotStartPayment'));
            }
        });
    }

    private verifyPayment(order: BuyOrder, response: any): void {
        this.buyOrdersService.verifyRazorpayPayment({
            buyOrderId: order.id!,
            razorpayOrderId: response?.razorpay_order_id,
            razorpayPaymentId: response?.razorpay_payment_id,
            razorpaySignature: response?.razorpay_signature
        }).subscribe({
            next: () => {
                this.isProcessingPayment = false;
                this.paymentError = '';
                this.messageService.add({
                    severity: 'success', summary: this.translate.instant('buyOrder.errors.paymentSuccessful'),
                    detail: this.translate.instant('buyOrder.errors.paymentCompletedDetail', { orderId: order.orderId }),
                });
                this.refreshOrder();
            },
            error: (err: any) => {
                this.isProcessingPayment = false;
                this.paymentError = extractApiErrorMessage(err, this.translate.instant('buyOrder.errors.paymentVerificationFailed'));
            }
        });
    }

    // Same maths as the API's RefundableAmount: price - its share of the coupon + its tax (no shipping),
    // taken from the same units the API will pick (the product's returnable rows, oldest first).
    get returnRefundEstimate(): number {
        const group = this.returnGroup;
        if (!group) return 0;
        let remaining = this.returnQty;
        let total = 0;
        for (const line of group.returnableLines) {
            if (remaining <= 0) break;
            const qty = Math.max(1, line.qty || 1);
            const units = Math.min(qty, remaining);
            total += refundableAmount(line) * units / qty;
            remaining -= units;
        }
        return Math.round(total * 100) / 100;
    }

    // ---------- cancel ----------

    // `value` is sent to the API and compared against in code (e.g. returnNoteRequired) - it must stay
    // in English regardless of UI language; `label` is the i18n key shown in the dropdown.
    readonly cancelReasons = [
        { value: 'Ordered by mistake', label: 'buyOrder.cancelReasons.mistake' },
        { value: 'Found a better price elsewhere', label: 'buyOrder.cancelReasons.betterPrice' },
        { value: 'Delivery is taking too long', label: 'buyOrder.cancelReasons.tooLong' },
        { value: 'Want to change the address or payment method', label: 'buyOrder.cancelReasons.changeAddress' },
        { value: 'No longer need the item', label: 'buyOrder.cancelReasons.noLongerNeed' },
        { value: 'Other', label: 'buyOrder.cancelReasons.other' },
    ];

    // Pre-translated for the p-select's optionLabel (a plain field name, not a function) - a custom
    // item/selectedItem ng-template would need the name "item", which collides with this component's
    // own `item` (BuyOrder) field throughout the whole template.
    get cancelReasonOptions() {
        return this.cancelReasons.map(r => ({ value: r.value, label: this.translate.instant(r.label) }));
    }
    cancelOpen = false;
    cancelReason = '';
    cancelNote = '';
    actionBusy = false;

    openCancel(): void {
        this.cancelReason = '';
        this.cancelNote = '';
        this.cancelOpen = true;
    }

    submitCancel(): void {
        if (this.actionBusy) return;
        if (!this.cancelReason) {
            this.messageService.add({
                severity: 'warn', summary: this.translate.instant('buyOrder.errors.reasonNeeded'),
                detail: this.translate.instant('buyOrder.errors.selectCancelReason'),
            });
            return;
        }

        this.actionBusy = true;
        this.buyOrdersService.cancelOrder({ id: this.item.id!, reason: this.cancelReason, note: this.cancelNote.trim() || undefined }).subscribe({
            next: () => {
                this.actionBusy = false;
                this.cancelOpen = false;
                // The cancel put the stock back: drop the app-wide cached products so the list shows it again.
                this.productStore.clearList();
                this.productStore.clearItem();
                this.messageService.add({
                    severity: 'success', summary: this.translate.instant('buyOrder.errors.orderCancelled'),
                    detail: this.translate.instant('buyOrder.errors.orderCancelledDetail', { orderId: this.item.orderId }),
                });
                this.refreshOrder();
            },
            error: (error: any) => {
                this.actionBusy = false;
                this.messageService.add({
                    severity: 'error', summary: this.translate.instant('buyOrder.errors.couldNotCancel'),
                    detail: extractApiErrorMessage(error, this.translate.instant('buyOrder.errors.couldNotCancelOrder')),
                });
            },
        });
    }

    // ---------- return ----------

    // Same value/label split as cancelReasons: `value` stays English (sent to the API, compared
    // against in returnNoteRequired), `label` is the i18n key shown in the dropdown.
    readonly returnReasons = [
        { value: 'Item is damaged or defective', label: 'buyOrder.returnReasons.damaged' },
        { value: 'Wrong item received', label: 'buyOrder.returnReasons.wrongItem' },
        { value: 'Item does not match the description', label: 'buyOrder.returnReasons.notAsDescribed' },
        { value: 'Item arrived late', label: 'buyOrder.returnReasons.arrivedLate' },
        { value: 'Quality is not as expected', label: 'buyOrder.returnReasons.qualityNotExpected' },
        { value: 'Other', label: 'buyOrder.returnReasons.other' },
    ];

    get returnReasonOptions() {
        return this.returnReasons.map(r => ({ value: r.value, label: this.translate.instant(r.label) }));
    }
    returnOpen = false;
    returnGroup: OrderItemGroup | null = null;
    returnQty = 1;
    returnReason = '';
    returnNote = '';

    // "Other" says nothing on its own, so it needs a few words.
    get returnNoteRequired(): boolean {
        return this.returnReason === 'Other';
    }

    get returnQtyOptions(): number[] {
        return Array.from({ length: this.returnGroup?.returnableQty ?? 0 }, (_, i) => i + 1);
    }

    get returnableGroups(): OrderItemGroup[] {
        return this.returnWindowOpen ? this.itemGroups.filter(g => g.returnableQty > 0) : [];
    }

    // Pre-translated display options for the returnableGroups p-select: optionLabel needs a plain
    // field, not a function, and a custom item/selectedItem ng-template would need the literal name
    // "item", which collides with this component's own `item` (BuyOrder) field across the whole template.
    get returnableGroupOptions(): { key: string; label: string }[] {
        return this.returnableGroups.map(g => ({
            key: g.key,
            label: `${titleCase(g.name)} ${this.translate.instant('buyOrder.view.dialogs.availableSuffix', { qty: g.returnableQty })}`,
        }));
    }

    // From an item row that item; from the order panel the first returnable one (the dialog lets
    // the customer switch when there are several).
    openReturn(group?: OrderItemGroup): void {
        group ??= this.returnableGroups[0];
        if (!group || !this.canReturnGroup(group)) return;
        this.returnGroup = group;
        this.returnQty = 1;
        this.returnReason = '';
        this.returnNote = '';
        this.returnMedia = [];
        this.returnUploading = 0;
        this.returnOpen = true;
    }

    // ---------- return photos / videos (stored as JSON in OrderDetail.ReturnMedia) ----------

    returnMedia: ReviewMedia[] = [];
    returnUploading = 0;

    get returnUploadingSlots(): number[] {
        return Array.from({ length: this.returnUploading }, (_, i) => i);
    }

    returnMediaOf(line: OrderDetail): ReviewMedia[] {
        return parseReviewMedia(line.returnMedia);
    }

    // Same limits as review media; uploaded to BuyOrder/FileUpload, which checks them again.
    addReturnMedia(input: HTMLInputElement): void {
        const picked = Array.from(input.files || []);
        input.value = ''; // so picking the same file again still fires (change)

        for (const file of picked) {
            if (this.returnMedia.length + this.returnUploading >= this.mediaLimits.maxFiles) {
                this.messageService.add({
                    severity: 'warn', summary: this.translate.instant('buyOrder.errors.tooManyFiles'),
                    detail: this.translate.instant('buyOrder.errors.maxFilesDetail', { max: this.mediaLimits.maxFiles }),
                });
                break;
            }
            if (!this.checkMediaFile(file)) continue;

            this.returnUploading++;
            this.buyOrdersService.fileUpload(file).subscribe({
                next: (uploaded: ReviewMedia) => {
                    this.returnUploading--;
                    this.returnMedia = [...this.returnMedia, uploaded];
                },
                error: (error: any) => {
                    this.returnUploading--;
                    this.messageService.add({
                        severity: 'error', summary: this.translate.instant('buyOrder.errors.uploadFailed'),
                        detail: extractApiErrorMessage(error, this.translate.instant('buyOrder.errors.couldNotUploadFile', { fileName: file.name })),
                    });
                },
            });
        }
    }

    removeReturnMedia(file: ReviewMedia): void {
        this.returnMedia = this.returnMedia.filter(f => f !== file);
    }

    selectReturnGroup(key: string): void {
        const group = this.returnableGroups.find(g => g.key === key);
        if (!group) return;
        this.returnGroup = group;
        this.returnQty = 1;
    }

    submitReturn(): void {
        if (this.actionBusy || !this.returnGroup) return;
        const group = this.returnGroup;
        const qty = Math.floor(Number(this.returnQty));
        if (!(qty >= 1 && qty <= group.returnableQty)) {
            this.messageService.add({
                severity: 'warn', summary: this.translate.instant('buyOrder.errors.checkQuantity'),
                detail: this.translate.instant('buyOrder.errors.returnQtyRange', { max: group.returnableQty }),
            });
            return;
        }
        if (!this.returnReason) {
            this.messageService.add({
                severity: 'warn', summary: this.translate.instant('buyOrder.errors.reasonNeeded'),
                detail: this.translate.instant('buyOrder.errors.selectReturnReason'),
            });
            return;
        }
        if (this.returnNoteRequired && !this.returnNote.trim()) {
            this.messageService.add({
                severity: 'warn', summary: this.translate.instant('buyOrder.errors.commentNeeded'),
                detail: this.translate.instant('buyOrder.errors.tellUsMore'),
            });
            return;
        }
        if (this.returnUploading > 0) {
            this.messageService.add({
                severity: 'warn', summary: this.translate.instant('buyOrder.errors.stillUploading'),
                detail: this.translate.instant('buyOrder.errors.waitForUploads'),
            });
            return;
        }

        this.actionBusy = true;
        this.buyOrdersService.requestReturn({
            id: this.item.id!,
            // Any returnable row of the product: the API picks that many returnable units of it.
            items: [{ orderDetailId: group.returnableLines[0].id!, qty }],
            reason: this.returnReason,
            note: this.returnNote.trim() || undefined,
            media: this.returnMedia.length ? JSON.stringify(this.returnMedia) : undefined,
        }).subscribe({
            next: () => {
                this.actionBusy = false;
                this.returnOpen = false;
                this.messageService.add({
                    severity: 'success',
                    summary: this.translate.instant('buyOrder.errors.returnRequested'),
                    detail: this.translate.instant('buyOrder.errors.returnRequestedDetail', { qty, name: group.name }),
                });
                this.refreshOrder();
            },
            error: (error: any) => {
                this.actionBusy = false;
                this.messageService.add({
                    severity: 'error', summary: this.translate.instant('buyOrder.errors.couldNotRequestReturn'),
                    detail: extractApiErrorMessage(error, this.translate.instant('buyOrder.errors.couldNotRequestReturnDetail')),
                });
            },
        });
    }

    // ---------- product reviews ----------
    // One review per customer per product, written once the order has reached them. Mirrors
    // OrderLifecycle.CanReview in BaseApi, which is the check that counts.

    get canReview(): boolean {
        return ['delivered', 'returnrequested', 'returnrejected', 'returned'].includes(this.status);
    }

    // The customer's existing reviews for this order's products, by product id.
    reviewsByProduct = new Map<number, ProductReview>();
    private reviewsKey = '';

    private loadReviews(order: BuyOrder): void {
        const key = String(order.id);
        if (this.reviewsKey === key) return;
        this.reviewsKey = key;
        this.reviewsByProduct = new Map();

        // Only a delivered order can have reviews written from it; skip the call otherwise.
        if (!['delivered', 'returnrequested', 'returnrejected', 'returned'].includes((order.orderStatus || '').trim().toLowerCase())) return;

        this.orderReviewsService.getOrderReviews(order.id!).subscribe({
            next: (reviews) => {
                if (this.reviewsKey !== key) return;
                this.reviewsByProduct = new Map((reviews || []).map(r => [r.productId!, r]));
            },
            // Not being able to show earlier reviews must not break the order page.
            error: () => { },
        });
    }

    // Every unit is its own OrderDetail row (Qty 1), but a review is per product - so the review
    // link is shown once, on the first row of each product.
    isFirstOfProduct(line: OrderDetail): boolean {
        return this.orderItems.find(i => i.productId === line.productId) === line;
    }

    reviewFor(line: OrderDetail): ProductReview | undefined {
        return this.reviewsByProduct.get(Number(line.productId));
    }

    reviewState(review: ProductReview): { text: string; css: string } {
        if (review.isReject) return { text: 'buyOrder.reviewState.notPublished', css: 'danger' };
        if (review.isApproved) return { text: 'buyOrder.reviewState.published', css: 'success' };
        return { text: 'buyOrder.reviewState.awaitingApproval', css: 'warning' };
    }

    // Remix icon class per star for a whole-number rating.
    starIcons(rating: number | undefined): string[] {
        return [1, 2, 3, 4, 5].map(n => (rating || 0) >= n ? 'ri-star-fill' : 'ri-star-line');
    }

    readonly ratingWords = ['', 'buyOrder.ratingWords.poor', 'buyOrder.ratingWords.fair', 'buyOrder.ratingWords.good', 'buyOrder.ratingWords.veryGood', 'buyOrder.ratingWords.excellent'];
    reviewOpen = false;
    reviewLine: OrderDetail | null = null;
    reviewRating = 0;
    reviewHover = 0;
    reviewTitle = '';
    reviewComment = '';

    // ---------- review photos / videos (stored as JSON in ProductReview.Image) ----------

    readonly mediaLimits = REVIEW_MEDIA_LIMITS;
    readonly mediaAccept = [...REVIEW_MEDIA_LIMITS.imageExtensions, ...REVIEW_MEDIA_LIMITS.videoExtensions].join(',');
    reviewMedia: ReviewMedia[] = [];
    mediaUploading = 0;

    // One spinner tile per file still uploading (the template loops over this).
    get uploadingSlots(): number[] {
        return Array.from({ length: this.mediaUploading }, (_, i) => i);
    }
    isVideo = (file: ReviewMedia) => isVideoMedia(file.filePath || file.fileName);

    mediaUrl(file: ReviewMedia): string {
        return environment.apiBaseUrl + 'ImportFiles/' + (file.filePath || '').replace(/\\/g, '/');
    }

    reviewMediaOf(review: ProductReview): ReviewMedia[] {
        return parseReviewMedia(review.image);
    }

    // Checks each picked file against the API's limits, then uploads the good ones one by one.
    addReviewMedia(input: HTMLInputElement): void {
        const picked = Array.from(input.files || []);
        input.value = ''; // so picking the same file again still fires (change)

        for (const file of picked) {
            if (this.reviewMedia.length + this.mediaUploading >= this.mediaLimits.maxFiles) {
                this.messageService.add({
                    severity: 'warn', summary: this.translate.instant('buyOrder.errors.tooManyFiles'),
                    detail: this.translate.instant('buyOrder.errors.maxFilesDetail', { max: this.mediaLimits.maxFiles }),
                });
                break;
            }
            if (!this.checkMediaFile(file)) continue;

            this.mediaUploading++;
            this.orderReviewsService.fileUpload(file).subscribe({
                next: (uploaded: ReviewMedia) => {
                    this.mediaUploading--;
                    this.reviewMedia = [...this.reviewMedia, uploaded];
                },
                error: (error: any) => {
                    this.mediaUploading--;
                    this.messageService.add({
                        severity: 'error', summary: this.translate.instant('buyOrder.errors.uploadFailed'),
                        detail: extractApiErrorMessage(error, this.translate.instant('buyOrder.errors.couldNotUploadFile', { fileName: file.name })),
                    });
                },
            });
        }
    }

    // Type and size check shared by the review and return pickers; tells the customer what is wrong.
    private checkMediaFile(file: File): boolean {
        const ext = mediaExtension(file.name);
        const video = this.mediaLimits.videoExtensions.includes(ext);
        if (!video && !this.mediaLimits.imageExtensions.includes(ext)) {
            this.messageService.add({
                severity: 'warn', summary: this.translate.instant('buyOrder.errors.fileNotSupported'),
                detail: this.translate.instant('buyOrder.errors.fileNotSupportedDetail', { fileName: file.name }),
            });
            return false;
        }
        if (file.size > (video ? this.mediaLimits.maxVideoBytes : this.mediaLimits.maxImageBytes)) {
            this.messageService.add({
                severity: 'warn', summary: this.translate.instant('buyOrder.errors.fileTooLarge'),
                detail: this.translate.instant(video ? 'buyOrder.errors.fileTooLargeVideo' : 'buyOrder.errors.fileTooLargeImage', { fileName: file.name }),
            });
            return false;
        }
        return true;
    }

    removeReviewMedia(file: ReviewMedia): void {
        this.reviewMedia = this.reviewMedia.filter(f => f !== file);
    }

    openReview(line: OrderDetail): void {
        const existing = this.reviewFor(line);
        this.reviewLine = line;
        this.reviewRating = existing?.rating ?? 0;
        this.reviewHover = 0;
        this.reviewTitle = existing?.name ?? '';
        this.reviewComment = existing?.comment ?? '';
        this.reviewMedia = parseReviewMedia(existing?.image);
        this.mediaUploading = 0;
        this.reviewOpen = true;
    }

    submitReview(): void {
        if (this.actionBusy || !this.reviewLine?.id) return;
        if (this.reviewRating < 1) {
            this.messageService.add({
                severity: 'warn', summary: this.translate.instant('buyOrder.errors.ratingNeeded'),
                detail: this.translate.instant('buyOrder.errors.chooseStarRating'),
            });
            return;
        }
        if (this.mediaUploading > 0) {
            this.messageService.add({
                severity: 'warn', summary: this.translate.instant('buyOrder.errors.stillUploading'),
                detail: this.translate.instant('buyOrder.errors.waitForUploads'),
            });
            return;
        }

        const isEdit = !!this.reviewFor(this.reviewLine);
        this.actionBusy = true;
        this.orderReviewsService.submitReview({
            orderSubId: this.reviewLine.id,
            rating: this.reviewRating,
            title: this.reviewTitle.trim() || undefined,
            comment: this.reviewComment.trim() || undefined,
            // '' (not undefined) so removing every file from an existing review clears them.
            image: this.reviewMedia.length ? JSON.stringify(this.reviewMedia) : '',
        }).subscribe({
            next: (review) => {
                this.actionBusy = false;
                this.reviewOpen = false;
                const next = new Map(this.reviewsByProduct);
                next.set(review.productId!, review);
                this.reviewsByProduct = next;
                this.messageService.add({
                    severity: 'success',
                    summary: this.translate.instant(isEdit ? 'buyOrder.errors.reviewUpdated' : 'buyOrder.errors.thanksForReview'),
                    detail: this.translate.instant('buyOrder.errors.reviewApprovalNote'),
                });
            },
            error: (error: any) => {
                this.actionBusy = false;
                this.messageService.add({
                    severity: 'error', summary: this.translate.instant('buyOrder.errors.couldNotSaveReview'),
                    detail: extractApiErrorMessage(error, this.translate.instant('buyOrder.errors.couldNotSaveReviewDetail')),
                });
            },
        });
    }

    // Re-read the order and its lines so the badge, tracker and buttons show the new status.
    // The item store skips a request for the id it already holds, so it is emptied first: without that a
    // numeric-id page (buyOrders/6) kept showing the old status after a cancel or a return.
    private refreshOrder(): void {
        this.orderItemsKey = '';
        this.store.clearItem();
        this.getData(this.viewId);
    }

    override edit() {
        BaseService.helperService.routeNavigate(this.navigatePath + '/edit/' + this.item.id);
    }
}



@Component({
    selector: 'app-buyOrders-view',
    templateUrl: './buyOrders-view.component.html',
    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule, PageBreadcrumbComponent]
})
export class BuyOrdersViewComponent extends BuyOrdersBaseViewComponent implements OnInit {
    buyOrderForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override buyOrdersService: BuyOrdersService
    ) {
        super(buyOrdersService);
    }

    ngOnInit() {
        let id = '';
        const idText = this.route.snapshot.paramMap.get('id')!;
        console.log("idText", idText);
        if (idText) {
            id = idText;
        }
        this.createForm(id);
        this.bindSteps();
    }
}


@Component({
    templateUrl: './buyOrders-view.component.html',
    standalone: true,
    imports: [SharedModule, PageBreadcrumbComponent]
})
export class BuyOrdersViewDialogComponent extends BuyOrdersBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override buyOrdersService: BuyOrdersService
    ) {
        super(buyOrdersService);
    }

    ngOnInit() {

        const id = this.config.data.id;
        this.createForm(id, true);
        this.bindSteps();
    }

    override navigateHome() {
        this.ref.close('refresh');
    }
}
