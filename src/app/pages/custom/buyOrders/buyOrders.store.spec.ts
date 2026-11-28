import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { BuyOrderStore } from './buyOrders.store';
import { BuyOrdersService } from './buyOrders.service';
import { LoginStore } from '../../../components/auth-system/login.store';

function setup(userId: number | undefined) {
  const service = {
    stateName: 'BuyOrder',
    get: vi.fn(),
    getAll: vi.fn(),
  };
  const loginStore = {
    loginInfo: { userInfo: () => (userId ? { userInfo: [{ id: userId }] } : undefined) },
  };
  TestBed.configureTestingModule({
    providers: [
      { provide: BuyOrdersService, useValue: service },
      { provide: LoginStore, useValue: loginStore },
    ],
  });
  return { service, store: TestBed.inject(BuyOrderStore) };
}

const order = { id: 5, orderId: 'ORD26000005', name: 'Test' };

describe('BuyOrderStore.getItemByOrderId (via the list feature)', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('filters the list by OrderId scoped to the logged-in user; the order is entities()[0]', () => {
    const { service, store } = setup(7);
    service.getAll.mockReturnValue(of({ success: true, data: [order] }));

    store.getItemByOrderId('ORD26000005');
    vi.advanceTimersByTime(250);

    expect(service.getAll).toHaveBeenCalledWith({ OrderId: 'ORD26000005', AppUserId: 7 });
    expect(store.list.dataStatus()).toBe('Loaded');
    expect(store.list.entities()[0]).toEqual(order);
  });

  it('skips the AppUserId scope when nobody is logged in', () => {
    const { service, store } = setup(undefined);
    service.getAll.mockReturnValue(of({ data: [order] }));

    store.getItemByOrderId('ORD26000005');
    vi.advanceTimersByTime(250);

    expect(service.getAll).toHaveBeenCalledWith({ OrderId: 'ORD26000005' });
  });

  it('a non-matching order number loads an empty list', () => {
    const { service, store } = setup(7);
    service.getAll.mockReturnValue(of({ data: [] }));

    store.getItemByOrderId('ORD-NOPE');
    vi.advanceTimersByTime(250);

    expect(store.list.dataStatus()).toBe('Loaded');
    expect(store.list.entities()).toEqual([]);
  });

  it('drops a previously viewed item and list so they cannot be shown for the new route', () => {
    const { service, store } = setup(7);
    service.get.mockReturnValue(of({ data: { id: 1, orderId: 'ORD26000001' } }));
    service.getAll.mockReturnValue(of({ data: [order] }));
    store.getItem('1');
    expect(store.item.dataStatus()).toBe('loaded');

    store.getItemByOrderId('ORD26000005');

    // synchronously, before the debounced list load has answered
    expect(store.item.dataStatus()).toBe('');
    expect(store.list.entities()).toEqual([]);
  });
});

describe('BuyOrderStore.getItem (numeric ids)', () => {
  it('goes through get() and unwraps the envelope', () => {
    const { service, store } = setup(7);
    service.get.mockReturnValue(of({ data: order }));

    store.getItem('5');

    expect(service.get).toHaveBeenCalledWith('5');
    expect(store.item.dataStatus()).toBe('loaded');
    expect(store.item.value()).toEqual(order);
  });
});
