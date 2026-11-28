/**
 * Turns a failed HTTP call into text that is safe to show in a toast.
 *
 * BaseApi wraps every response in {success, data, errors, ...}, and on
 * failure `errors` is an array of {field, message} objects - not a string.
 * Rendering it directly in a toast shows "[object Object]"; this pulls out
 * the first message, falling back to the envelope's own message, then to
 * the caller-supplied default.
 *
 * Auth failures never carry that envelope: the API's auth filter answers 401
 * with a bare "user is unauthorized" string, and HttpErrorResponse.message is
 * "Http failure response for https://host/WishList/Add: 401 ...". Neither is
 * something a shopper should read, so status codes are mapped first.
 */
/**
 * Whether the API refused the request because of one field, e.g. "Coupon" when checkout refuses a coupon
 * that can no longer be used (its last use was taken by another order a moment earlier).
 */
export function isApiFieldError(err: any, field: string): boolean {
  const apiErrors = err?.error?.errors;
  return Array.isArray(apiErrors) && apiErrors.some((e: any) => String(e?.field ?? '').toLowerCase() === field.toLowerCase());
}

export function extractApiErrorMessage(err: any, fallback: string): string {
  // BaseService.handleError has already cleared the session and redirected to /login on a 401;
  // this is the message the user sees while that happens.
  if (err?.status === 401) {
    return 'Please log in to continue. Your session may have expired.';
  }
  if (err?.status === 403) {
    return 'You do not have permission to do this.';
  }
  if (err?.status === 0) {
    return 'Cannot reach the server. Please check your connection and try again.';
  }

  const apiErrors = err?.error?.errors;
  if (Array.isArray(apiErrors) && apiErrors.length && apiErrors[0]?.message) {
    return apiErrors[0].message;
  }
  if (typeof err?.error?.message === 'string' && err.error.message) {
    return err.error.message;
  }

  // A 404 with no API message means the endpoint itself does not exist (for example the API is
  // older than this page). "Please try again" would be wrong: retrying cannot help.
  if (err?.status === 404) {
    return 'This service is not available right now. Please refresh the page or try again later.';
  }

  // Never surface Angular's "Http failure response for <url>: <status>" text (it leaks the API URL).
  const message = err?.message;
  if (typeof message === 'string' && message && !message.startsWith('Http failure')) {
    return message;
  }
  return fallback;
}
