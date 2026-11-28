import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { MessageService } from 'primeng/api';
import { TranslateService } from '@ngx-translate/core';
import { Subject, of, throwError } from 'rxjs';
import { BuyOrdersViewComponent } from './buyOrders-view.component';
import { BuyOrdersService } from '../buyOrders.service';
import { BuyOrderStore } from '../buyOrders.store';
import { OrderDetailStore } from '../../../user/orderDetails/orderDetails.store';
import { OrderReviewsService } from '../orderReviews.service';

const daysAgo = (days: number) => new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

const line = (id: number, extra: object = {}) => ({ id, name: 'Phone ' + id, qty: 1, totalAmount: 1000, couponDiscount: 100, totalGst: 180, ...extra });

function setup(order: any, lines: any[] = [line(11)], reviews: any[] = []) {
  const orderSignal = signal<any>(order);
  const service = {
    stateName: 'BuyOrder',
    cancelOrder: vi.fn(() => of({})),
    requestReturn: vi.fn(() => of({})),
    fileUpload: vi.fn((file: File): any => of({ fileName: file.name, filePath: 'BuyOrder/' + file.name, type: 'BuyOrder' })),
    getShipmentForOrder: vi.fn(() => of(null)),
  };
  const store = {
    item: { value: orderSignal, dataStatus: signal('loaded') },
    list: { dataStatus: signal(''), entities: signal([]) },
    getItem: vi.fn(),
    getItemByOrderId: vi.fn(),
    clearItem: vi.fn(),
  };
  const orderDetailStore = {
    list: { entities: signal(lines) },
    clearList: vi.fn(),
    setListSearch: vi.fn(),
    loadList: vi.fn(),
  };
  const reviewService = {
    getOrderReviews: vi.fn(() => of(reviews)),
    submitReview: vi.fn((payload: any) => of({ id: 90, productId: 501, rating: payload.rating, name: payload.title, comment: payload.comment, isApproved: false, isReject: false })),
    fileUpload: vi.fn((file: File) => of({ fileName: file.name, filePath: 'ProductReview/' + file.name, type: 'ProductReview' })),
  };

  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      MessageService,
      { provide: BuyOrdersService, useValue: service },
      { provide: BuyOrderStore, useValue: store },
      { provide: OrderDetailStore, useValue: orderDetailStore },
      { provide: OrderReviewsService, useValue: reviewService },
      { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id: '6' }) } } },
    ],
  });

  const fixture = TestBed.createComponent(BuyOrdersViewComponent);
  fixture.detectChanges();
  const component = fixture.componentInstance;
  const toast = vi.spyOn(component.messageService, 'add');
  const el = fixture.nativeElement as HTMLElement;
  const buttonTexts = () => Array.from(el.querySelectorAll('.orderActions button')).map(b => b.textContent?.trim());
  // Each step's label is a translation key; read it the way the page shows it.
  const translate = TestBed.inject(TranslateService);
  const steps = () => component.trackSteps.map(s => `${translate.instant(s.label)}:${s.state}`);
  return { fixture, component, service, store, orderDetailStore, reviewService, orderSignal, toast, el, buttonTexts, steps };
}

const order = (status: string, extra: object = {}) => ({
  id: 6, orderId: 'ORD26000006', orderStatus: status, paymentStatus: 'Pending', orderTotalAmt: 1080,
  createDate: daysAgo(3), ...extra,
});

describe('BuyOrdersViewComponent - order tracking', () => {
  it('shows progress through fulfilment', () => {
    const { steps, el } = setup(order('Processing'));

    expect(steps()).toEqual([
      'Order Placed:done', 'Processing:current', 'Shipped:pending', 'Out for Delivery:pending', 'Delivered:pending',
    ]);
    expect(el.querySelector('.trackStepCurrent .trackLabel')?.textContent?.trim()).toBe('Processing');
    expect(el.querySelector('.statusBadge')?.textContent?.trim()).toBe('Processing');
  });

  it('words the stored status for people ("Orderplaced" -> "Order Placed")', () => {
    const { el } = setup(order('Orderplaced'));

    expect(el.querySelector('.statusBadge')?.textContent?.trim()).toBe('Order Placed');
  });

  it('marks everything done once delivered', () => {
    const { steps } = setup(order('Delivered'));

    expect(steps().every(s => s.endsWith(':done'))).toBe(true);
  });

  it('shows a cancelled order and its refund when it was paid', () => {
    const { steps } = setup(order('Cancelled', { paymentStatus: 'Completed', refundStatus: 'Initiated' }));

    expect(steps()).toEqual(['Order Placed:done', 'Cancelled:failed', 'Refund:current']);
  });

  it('shows a cancelled order without a refund step when nothing was paid', () => {
    const { steps } = setup(order('Cancelled'));

    expect(steps()).toEqual(['Order Placed:done', 'Cancelled:failed']);
  });

  it('shows the return journey', () => {
    expect(setup(order('ReturnRequested')).steps())
      .toEqual(['Order Placed:done', 'Delivered:done', 'Return Requested:current', 'Return Approved:pending', 'Refund:pending']);
    TestBed.resetTestingModule();
    expect(setup(order('ReturnRejected')).steps())
      .toEqual(['Order Placed:done', 'Delivered:done', 'Return Requested:done', 'Return Rejected:failed']);
  });

  it('tells a cancelled-order refund from a return refund', () => {
    // Only a paid order can be refunded (the API will not move an unpaid one to Refund).
    const cancelled = setup(order('Refund', { paymentStatus: 'Completed', refundStatus: 'Initiated', refundNotes: 'Cancelled by customer: x' })).steps();
    TestBed.resetTestingModule();
    const returned = setup(order('Refund', { refundStatus: 'Initiated', refundNotes: 'Return requested by customer: x' }), [line(11, { isRefund: true })]).steps();

    expect(cancelled).toEqual(['Order Placed:done', 'Cancelled:failed', 'Refund:current']);
    expect(returned).toEqual(['Order Placed:done', 'Delivered:done', 'Return Requested:done', 'Return Approved:done', 'Refund:current']);
  });
});

describe('BuyOrdersViewComponent - what the customer can do', () => {
  it('offers Cancel before the order ships, and no Return', () => {
    expect(setup(order('Orderplaced')).buttonTexts()).toEqual(['Cancel Order']);
    TestBed.resetTestingModule();
    expect(setup(order('Processing')).buttonTexts()).toEqual(['Cancel Order']);
  });

  it('offers nothing once it has shipped', () => {
    for (const status of ['Shipped', 'OutForDelivery']) {
      TestBed.resetTestingModule();
      const { buttonTexts, el } = setup(order(status));
      expect(buttonTexts()).toEqual([]);
      expect(el.querySelector('.orderActions')).toBeNull();
    }
  });

  const returnButtons = (el: HTMLElement) => Array.from(el.querySelectorAll('.lineReturnBtn')).map(b => b.textContent?.replace(/\s+/g, ' ').trim());

  it('offers Return on each item of a recently delivered order', () => {
    const { buttonTexts, el } = setup(order('Delivered', { deliveredDate: daysAgo(2) }), [line(11, { productId: '501' }), line(12, { productId: '502' })]);

    expect(buttonTexts()).toEqual(['Return Items']);
    expect(returnButtons(el)).toEqual(['Return item', 'Return item']);
  });

  it('offers Return when the order was set to Delivered from admin and its lines still say OrderPlaced', () => {
    const { el, component } = setup(order('Delivered', { deliveredDate: daysAgo(1) }), [
      line(11, { productId: '501', orderStatus: 'OrderPlaced' }),
      line(12, { productId: '501', orderStatus: 'Confirmed' }), // any other admin enum value
    ]);

    expect(component.itemGroups[0]).toEqual(expect.objectContaining({ orderedQty: 2, returnableQty: 2 }));
    expect(returnButtons(el)).toEqual(['Return item']);
  });

  it('counts the window from the last update when deliveredDate is empty, not from the order date', () => {
    const { buttonTexts } = setup(order('Delivered', { createDate: daysAgo(20), updateDate: daysAgo(2) }), [line(11, { orderStatus: 'OrderPlaced' })]);

    expect(buttonTexts()).toEqual(['Return Items']);
  });

  it('opens the dialog from the order panel with the first returnable item, and lets the customer switch', () => {
    const { component } = setup(order('Delivered', { deliveredDate: daysAgo(1) }), [
      line(11, { productId: '501', name: 'Phone' }), line(12, { productId: '502', name: 'Case' }),
    ]);

    component.openReturn();
    expect(component.returnGroup?.name).toBe('Phone');
    expect(component.returnableGroups.length).toBe(2);

    component.selectReturnGroup(component.returnableGroups[1].key);
    expect(component.returnGroup?.name).toBe('Case');
  });

  it('says the window has closed for an old delivery, with no Return button', () => {
    const { el } = setup(order('Delivered', { deliveredDate: daysAgo(10) }));

    expect(returnButtons(el)).toEqual([]);
    expect(el.querySelector('.orderActions')?.textContent).toContain('return window for this order closed');
  });

  it('does not offer a return for units that are already in a return', () => {
    const { el } = setup(order('ReturnRequested', { deliveredDate: daysAgo(1) }), [line(11, { isRefund: true, orderStatus: 'ReturnRequested' })]);

    expect(returnButtons(el)).toEqual([]);
  });

  it('shows that a return is being reviewed', () => {
    const { el, buttonTexts } = setup(order('ReturnRequested'), [line(11, { isRefund: true, orderStatus: 'ReturnRequested', returnReason: 'Wrong item received' })]);

    expect(buttonTexts()).toEqual([]);
    expect(el.querySelector('.orderActions')?.textContent).toContain('being reviewed');
    expect(el.querySelector('.lineTag')?.textContent?.trim()).toBe('1 × Return Requested');
    expect(el.querySelector('.lineReturnInfo')?.textContent).toContain('Wrong item received');
  });
});

describe('BuyOrdersViewComponent - cancelling', () => {
  it('needs a reason before anything is sent', () => {
    const { component, service, toast } = setup(order('Orderplaced'));

    component.openCancel();
    component.submitCancel();

    expect(service.cancelOrder).not.toHaveBeenCalled();
    expect(toast).toHaveBeenCalledWith(expect.objectContaining({ severity: 'warn' }));
  });

  it('cancels, closes the dialog and reloads the order', () => {
    const { component, service, store, toast } = setup(order('Orderplaced'));
    store.getItem.mockClear();

    component.openCancel();
    component.cancelReason = 'Ordered by mistake';
    component.cancelNote = '  wrong colour ';
    component.submitCancel();

    expect(service.cancelOrder).toHaveBeenCalledWith({ id: 6, reason: 'Ordered by mistake', note: 'wrong colour' });
    expect(component.cancelOpen).toBe(false);
    expect(component.actionBusy).toBe(false);
    expect(toast).toHaveBeenCalledWith(expect.objectContaining({ severity: 'success', summary: 'Order cancelled' }));
    expect(store.getItem).toHaveBeenCalledWith('6');
  });

  it('shows the API reason when cancelling is refused, and keeps the dialog open', () => {
    const { component, service, toast } = setup(order('Orderplaced'));
    service.cancelOrder.mockReturnValue(throwError(() => ({
      status: 400,
      error: { errors: [{ field: 'Request', message: 'This order is shipped and can no longer be cancelled.' }] },
    })));

    component.openCancel();
    component.cancelReason = 'Other';
    component.submitCancel();

    expect(toast).toHaveBeenCalledWith(expect.objectContaining({
      severity: 'error',
      detail: 'This order is shipped and can no longer be cancelled.',
    }));
    expect(component.cancelOpen).toBe(true);
    expect(component.actionBusy).toBe(false);
  });

  it('cannot be submitted twice while a request is in flight', () => {
    const { component, service } = setup(order('Orderplaced'));
    service.cancelOrder.mockReturnValue(new Subject());

    component.openCancel();
    component.cancelReason = 'Other';
    component.submitCancel();
    component.submitCancel();

    expect(service.cancelOrder).toHaveBeenCalledTimes(1);
  });
});

describe('BuyOrdersViewComponent - returning', () => {
  const delivered = () => order('Delivered', { deliveredDate: daysAgo(1) });
  // Five units of one product: one OrderDetail row each, as AddOrder stores them.
  const fivePhones = (statuses: string[] = []) => [21, 22, 23, 24, 25].map((id, i) =>
    line(id, { productId: '501', name: 'Phone', salePrice: 1000, orderStatus: statuses[i] || 'Delivered' }));

  it('shows one row per product with the ordered quantity', () => {
    const { component, el } = setup(delivered(), fivePhones());

    expect(component.itemGroups.length).toBe(1);
    expect(component.itemGroups[0]).toEqual(expect.objectContaining({ orderedQty: 5, returnableQty: 5, inReturnQty: 0 }));
    expect(el.querySelectorAll('.orderLineItem').length).toBe(1);
  });

  it('opens the dialog for the chosen product with its quantities', () => {
    const { component } = setup(delivered(), fivePhones(['ReturnRequested', 'Returned']));
    const group = component.itemGroups[0];

    component.openReturn(group);

    expect(component.returnOpen).toBe(true);
    expect(component.returnGroup).toBe(group);
    expect(group).toEqual(expect.objectContaining({ orderedQty: 5, inReturnQty: 2, returnableQty: 3 }));
    expect(component.returnQtyOptions).toEqual([1, 2, 3]);
    expect(component.returnQty).toBe(1);
  });

  it('keeps the remaining units at their normal status after a partial return', () => {
    const { el } = setup(order('ReturnRequested', { deliveredDate: daysAgo(1) }), fivePhones(['ReturnRequested', 'ReturnRequested']));

    expect(Array.from(el.querySelectorAll('.lineStatuses .lineTag')).map(t => t.textContent?.trim()))
      .toEqual(['2 × Return Requested', '3 × Delivered']);
    expect(el.querySelector('.lineReturnBtn')?.textContent).toContain('3 left');
  });

  it('offers no Return once every unit has been sent back', () => {
    const { component, el } = setup(order('Refund', { deliveredDate: daysAgo(1) }), fivePhones(['Refund', 'Refund', 'Returned', 'ReturnRequested', 'ReturnRejected']));

    expect(component.itemGroups[0].returnableQty).toBe(0);
    expect(el.querySelector('.lineReturnBtn')).toBeNull();
    component.openReturn(component.itemGroups[0]);
    expect(component.returnOpen).toBe(false);
  });

  it('needs a valid quantity and a reason, and a comment for "Other"', () => {
    const { component, service, toast } = setup(delivered(), fivePhones());

    component.openReturn(component.itemGroups[0]);
    component.returnQty = 6;
    component.submitReturn();
    expect(toast).toHaveBeenLastCalledWith(expect.objectContaining({ summary: 'Check the quantity' }));

    component.returnQty = 2;
    component.submitReturn();
    expect(toast).toHaveBeenLastCalledWith(expect.objectContaining({ summary: 'Reason needed' }));

    component.returnReason = 'Other';
    component.submitReturn();
    expect(toast).toHaveBeenLastCalledWith(expect.objectContaining({ summary: 'Comment needed' }));
    expect(service.requestReturn).not.toHaveBeenCalled();
  });

  it('sends the product and quantity, then reloads the order', () => {
    const { component, service, store, toast } = setup(delivered(), fivePhones(['ReturnRequested']));
    store.getItem.mockClear();

    component.openReturn(component.itemGroups[0]);
    component.returnQty = 2;
    component.returnReason = 'Item is damaged or defective';
    component.returnNote = '  screen cracked ';
    component.submitReturn();

    expect(service.requestReturn).toHaveBeenCalledWith({
      id: 6, items: [{ orderDetailId: 22, qty: 2 }], reason: 'Item is damaged or defective', note: 'screen cracked',
    });
    expect(component.returnOpen).toBe(false);
    expect(toast).toHaveBeenCalledWith(expect.objectContaining({ severity: 'success', summary: 'Return requested' }));
    expect(store.getItem).toHaveBeenCalledWith('6');
  });

  const pick = (...files: File[]) => ({ files, value: 'x' }) as unknown as HTMLInputElement;
  const fileOf = (name: string, bytes = 10) => new File([new Uint8Array(bytes)], name);

  it('uploads photos/videos of the item to BuyOrder and sends them with the return', () => {
    const { component, service } = setup(delivered(), fivePhones());

    component.openReturn(component.itemGroups[0]);
    component.addReturnMedia(pick(fileOf('crack.jpg'), fileOf('unboxing.mp4')));
    expect(service.fileUpload).toHaveBeenCalledTimes(2);
    expect(component.returnMedia.map(f => f.filePath)).toEqual(['BuyOrder/crack.jpg', 'BuyOrder/unboxing.mp4']);

    component.removeReturnMedia(component.returnMedia[0]);
    component.returnReason = 'Item is damaged or defective';
    component.submitReturn();

    expect(service.requestReturn).toHaveBeenCalledWith(expect.objectContaining({
      media: JSON.stringify([{ fileName: 'unboxing.mp4', filePath: 'BuyOrder/unboxing.mp4', type: 'BuyOrder' }]),
    }));
  });

  it('refuses unsupported or oversized files before uploading, and starts each dialog empty', () => {
    const { component, service, toast } = setup(delivered(), fivePhones());

    component.openReturn(component.itemGroups[0]);
    component.addReturnMedia(pick(fileOf('invoice.pdf')));
    expect(toast).toHaveBeenLastCalledWith(expect.objectContaining({ summary: 'File not supported' }));
    component.addReturnMedia(pick(fileOf('big.jpg', 5 * 1024 * 1024 + 1)));
    expect(toast).toHaveBeenLastCalledWith(expect.objectContaining({ summary: 'File too large' }));
    expect(service.fileUpload).not.toHaveBeenCalled();

    component.addReturnMedia(pick(...[1, 2, 3, 4, 5, 6].map(n => fileOf(`p${n}.png`))));
    expect(component.returnMedia.length).toBe(5);
    expect(toast).toHaveBeenLastCalledWith(expect.objectContaining({ summary: 'Too many files' }));

    component.openReturn(component.itemGroups[0]);
    expect(component.returnMedia).toEqual([]);
  });

  it('waits for uploads to finish before sending the return', () => {
    const { component, service, toast } = setup(delivered(), fivePhones());
    const upload = new Subject<any>();
    service.fileUpload.mockReturnValue(upload);

    component.openReturn(component.itemGroups[0]);
    component.returnReason = 'Wrong item received';
    component.addReturnMedia(pick(fileOf('wrong.jpg')));
    component.submitReturn();
    expect(toast).toHaveBeenLastCalledWith(expect.objectContaining({ summary: 'Still uploading' }));
    expect(service.requestReturn).not.toHaveBeenCalled();

    upload.next({ fileName: 'wrong.jpg', filePath: 'BuyOrder/wrong.jpg', type: 'BuyOrder' });
    component.submitReturn();
    expect(service.requestReturn).toHaveBeenCalled();
  });

  it('shows the photos/videos sent with a return on the item row', () => {
    const media = JSON.stringify([{ fileName: 'a.jpg', filePath: 'BuyOrder/a.jpg' }, { fileName: 'b.mp4', filePath: 'BuyOrder/b.mp4' }]);
    const { el } = setup(order('ReturnRequested', { deliveredDate: daysAgo(1) }), fivePhones(['ReturnRequested']).map((l, i) =>
      i === 0 ? { ...l, returnReason: 'Item is damaged or defective', returnRequestDate: daysAgo(0), returnMedia: media } : l));

    const thumbs = el.querySelectorAll('.returnMediaThumbs a');
    expect(thumbs.length).toBe(2);
    expect(thumbs[0].querySelector('img')?.getAttribute('src')).toContain('ImportFiles/BuyOrder/a.jpg');
    expect(thumbs[1].querySelector('video')).not.toBeNull();
  });

  it('estimates the refund like the API does: price - coupon share + tax, per returned unit', () => {
    const { component } = setup(delivered(), fivePhones());

    component.openReturn(component.itemGroups[0]);
    expect(component.returnRefundEstimate).toBe(1080); // 1000 - 100 + 180

    component.returnQty = 3;
    expect(component.returnRefundEstimate).toBe(3240);
  });

  it('scales the estimate for an older row that holds several units', () => {
    const { component } = setup(delivered(), [line(31, { productId: '601', qty: 4, totalAmount: 4000, couponDiscount: 400, totalGst: 720 })]);

    component.openReturn(component.itemGroups[0]);
    component.returnQty = 1;
    expect(component.returnRefundEstimate).toBe(1080);
  });

  it('shows the friendly login message when the session has expired (401)', () => {
    const { component, service, toast } = setup(delivered());
    service.requestReturn.mockReturnValue(throwError(() => ({ status: 401, message: 'Http failure response for https://x/BuyOrder/RequestReturn: 401' })));

    component.openReturn(component.itemGroups[0]);
    component.returnReason = 'Item arrived late';
    component.submitReturn();

    expect(toast).toHaveBeenLastCalledWith(expect.objectContaining({
      severity: 'error',
      detail: 'Please log in to continue. Your session may have expired.',
    }));
  });
});

describe('BuyOrdersViewComponent - product reviews', () => {
  const delivered = () => order('Delivered', { updateDate: daysAgo(1) });
  const reviewLinks = (el: HTMLElement) => Array.from(el.querySelectorAll('.orderLineItem .linkBtn:not(.lineReturnBtn)')).map(b => b.textContent?.trim());

  it('offers "Rate & review" per item only once the order is delivered', () => {
    const shipped = setup(order('Shipped'), [line(11, { productId: '501' })]);
    expect(reviewLinks(shipped.el)).toEqual([]);
    expect(shipped.reviewService.getOrderReviews).not.toHaveBeenCalled();
    TestBed.resetTestingModule();

    const { el, reviewService } = setup(delivered(), [line(11, { productId: '501' })]);
    expect(reviewService.getOrderReviews).toHaveBeenCalledWith(6);
    expect(reviewLinks(el)).toEqual(['Rate & review']);
  });

  it('shows the existing review with its moderation state instead', () => {
    const { el, fixture } = setup(delivered(), [line(11, { productId: '501' })], [{ id: 90, productId: 501, rating: 4, isApproved: false, isReject: false }]);
    fixture.detectChanges();

    expect(reviewLinks(el)).toEqual(['Edit review']);
    expect(el.querySelectorAll('.lineReview .ri-star-fill').length).toBe(4);
    expect(el.querySelector('.lineReview .lineTag')?.textContent?.trim()).toBe('Awaiting approval');
  });

  it('needs a star rating before submitting', () => {
    const { component, reviewService, toast } = setup(delivered(), [line(11, { productId: '501' })]);

    component.openReview(component.orderItems[0]);
    component.submitReview();

    expect(reviewService.submitReview).not.toHaveBeenCalled();
    expect(toast).toHaveBeenCalledWith(expect.objectContaining({ severity: 'warn', summary: 'Rating needed' }));
  });

  it('submits the review for the order line and shows it as awaiting approval', () => {
    const { component, reviewService, toast } = setup(delivered(), [line(11, { productId: '501' })]);

    component.openReview(component.orderItems[0]);
    component.reviewRating = 5;
    component.reviewTitle = '  Great phone ';
    component.reviewComment = '';
    component.submitReview();

    expect(reviewService.submitReview).toHaveBeenCalledWith({ orderSubId: 11, rating: 5, title: 'Great phone', comment: undefined, image: '' });
    expect(component.reviewOpen).toBe(false);
    expect(component.reviewFor(component.orderItems[0])?.rating).toBe(5);
    expect(toast).toHaveBeenCalledWith(expect.objectContaining({ severity: 'success', summary: 'Thanks for your review' }));
  });

  it('pre-fills the form when editing an existing review', () => {
    const { component } = setup(delivered(), [line(11, { productId: '501' })], [{ id: 90, productId: 501, rating: 3, name: 'Okay', comment: 'Fine' }]);

    component.openReview(component.orderItems[0]);

    expect([component.reviewRating, component.reviewTitle, component.reviewComment]).toEqual([3, 'Okay', 'Fine']);
  });
});

describe('BuyOrdersViewComponent - one row per unit', () => {
  it('shows the review link once per product even when each unit is its own row', () => {
    const { el } = setup(order('Delivered', { updateDate: daysAgo(1) }), [
      line(11, { productId: '501' }), line(12, { productId: '501' }), line(13, { productId: '502' }),
    ]);

    expect(Array.from(el.querySelectorAll('.orderLineItem .linkBtn:not(.lineReturnBtn)')).map(b => b.textContent?.trim()))
      .toEqual(['Rate & review', 'Rate & review']);
  });
});

describe('BuyOrdersViewComponent - review photos and videos', () => {
  const delivered = () => order('Delivered', { updateDate: daysAgo(1) });
  const pick = (...files: File[]) => ({ files, value: 'x' } as unknown as HTMLInputElement);
  const fileOf = (name: string, bytes = 1000) => new File([new Uint8Array(bytes)], name);

  it('uploads photos and videos and sends them with the review', () => {
    const { component, reviewService } = setup(delivered(), [line(11, { productId: '501' })]);
    component.openReview(component.orderItems[0]);

    component.addReviewMedia(pick(fileOf('front.jpg'), fileOf('unboxing.mp4')));
    component.reviewRating = 4;
    component.submitReview();

    expect(reviewService.fileUpload).toHaveBeenCalledTimes(2);
    const sent = (reviewService.submitReview.mock.calls[0] as any[])[0];
    expect(JSON.parse(sent.image).map((f: any) => f.filePath)).toEqual(['ProductReview/front.jpg', 'ProductReview/unboxing.mp4']);
  });

  it('refuses other file types and oversized files before uploading', () => {
    const { component, reviewService, toast } = setup(delivered(), [line(11, { productId: '501' })]);
    component.openReview(component.orderItems[0]);

    component.addReviewMedia(pick(fileOf('invoice.pdf'), fileOf('huge.jpg', 6 * 1024 * 1024)));

    expect(reviewService.fileUpload).not.toHaveBeenCalled();
    expect(toast).toHaveBeenCalledWith(expect.objectContaining({ summary: 'File not supported' }));
    expect(toast).toHaveBeenCalledWith(expect.objectContaining({ summary: 'File too large' }));
  });

  it('allows at most 5 files', () => {
    const { component, reviewService } = setup(delivered(), [line(11, { productId: '501' })]);
    component.openReview(component.orderItems[0]);

    component.addReviewMedia(pick(...[1, 2, 3, 4, 5, 6].map(n => fileOf(`p${n}.png`))));

    expect(reviewService.fileUpload).toHaveBeenCalledTimes(5);
    expect(component.reviewMedia.length).toBe(5);
  });

  it('shows the saved files when editing and clears them when all are removed', () => {
    const saved = JSON.stringify([{ fileName: 'a.jpg', filePath: 'ProductReview/a.jpg', type: 'ProductReview' }]);
    const { component, reviewService } = setup(delivered(), [line(11, { productId: '501' })], [{ id: 90, productId: 501, rating: 3, image: saved }]);

    component.openReview(component.orderItems[0]);
    expect(component.reviewMedia.map(f => f.filePath)).toEqual(['ProductReview/a.jpg']);

    component.removeReviewMedia(component.reviewMedia[0]);
    component.submitReview();
    expect((reviewService.submitReview.mock.calls[0] as any[])[0].image).toBe('');
  });
});

describe('BuyOrdersViewComponent - reviews belong to an order line', () => {
  it('matches a review to its order line (OrderSubId), not just to the product', () => {
    const { component } = setup(order('Delivered', { updateDate: daysAgo(1) }),
      [line(11, { productId: '501' }), line(13, { productId: '502' })],
      [{ id: 91, productId: 502, orderSubId: 13, buyOrderId: 6, rating: 2 }]);

    expect(component.reviewFor(component.orderItems[0])).toBeUndefined();
    expect(component.reviewFor(component.orderItems[1])?.id).toBe(91);
  });
});
