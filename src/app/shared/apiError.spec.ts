import { HttpErrorResponse } from '@angular/common/http';
import { extractApiErrorMessage } from './apiError';

describe('extractApiErrorMessage', () => {
  const fallback = 'Failed to add to wishlist';

  it('tells the user to log in on a 401 instead of showing the raw HTTP failure text', () => {
    const err = new HttpErrorResponse({
      status: 401,
      url: 'https://localhost:44351/WishList/Add',
      error: 'user is unauthorized',
    });

    // Angular builds this text itself: "Http failure response for https://...: 401 ..."
    expect(err.message).toContain('https://localhost:44351/WishList/Add');
    const message = extractApiErrorMessage(err, fallback);

    expect(message).toBe('Please log in to continue. Your session may have expired.');
    expect(message).not.toContain('localhost');
  });

  it('maps 403 and network failures to readable messages', () => {
    expect(extractApiErrorMessage({ status: 403 }, fallback)).toBe('You do not have permission to do this.');
    expect(extractApiErrorMessage({ status: 0 }, fallback)).toBe('Cannot reach the server. Please check your connection and try again.');
  });

  it('still prefers the API envelope message for other errors', () => {
    expect(extractApiErrorMessage({ status: 400, error: { errors: [{ field: 'x', message: 'Name is required.' }] } }, fallback))
      .toBe('Name is required.');
    expect(extractApiErrorMessage({ status: 500, error: { message: 'Something broke.' } }, fallback)).toBe('Something broke.');
  });

  it('keeps the API message on a 404, but does not say "try again" when the endpoint itself is missing', () => {
    expect(extractApiErrorMessage({ status: 404, error: { errors: [{ field: 'Request', message: 'Order not found.' }] } }, fallback))
      .toBe('Order not found.');

    const missingRoute = new HttpErrorResponse({ status: 404, url: 'https://localhost:44351/BuyOrder/CancelOrder', error: null });
    const message = extractApiErrorMessage(missingRoute, 'Could not cancel the order. Please try again.');

    expect(message).toBe('This service is not available right now. Please refresh the page or try again later.');
    expect(message).not.toContain('localhost');
  });

  it('falls back instead of leaking "Http failure response for <url>"', () => {
    const err = new HttpErrorResponse({ status: 500, url: 'https://localhost:44351/WishList/Add', error: null });

    expect(extractApiErrorMessage(err, fallback)).toBe(fallback);
  });
});
