import { inject } from '@angular/core';
import { CanActivateFn } from '@angular/router';
import { HelperService } from '../../../shared/helperService';

export const authGuard: CanActivateFn = (_route, state) => {
  const helperService = inject(HelperService);

  // The admin's design preview opens every page without logging in (the cart, wishlist and orders then show empty).
  if (!helperService.isUserLoggedIn && !helperService.isPreview) {
    helperService.redirectToLogin(state.url);
    return false;
  }
  return true;
};
