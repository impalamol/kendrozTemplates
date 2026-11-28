import { inject } from '@angular/core';
import { CanActivateFn } from '@angular/router';
import { HelperService } from '../../../shared/helperService';

export const authAdminGuard: CanActivateFn = (_route, state) => {
  const helperService = inject(HelperService);

  if (!helperService.isAdminUser) {
    helperService.redirectToLogin(state.url);
    return false;
  }
  return true;
};
