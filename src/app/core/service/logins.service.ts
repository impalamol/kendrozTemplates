/**
 * LoginsService — handles all authentication-related API calls.
 *
 * This service extends BaseService<Login> which gives it generic
 * CRUD methods (get, add, update, delete, etc.). The methods below
 * are login-specific endpoints.
 */
import { Injectable } from '@angular/core';
import { Login } from '../model';
import { catchError, map } from 'rxjs';
import { BaseService } from '../../sharedBase/baseService';

@Injectable({
  providedIn: 'root'
})
export class LoginsService extends BaseService<Login> {
  constructor() {
    super('Login');
  }

  /**
   * Fetches role-based permissions for the given role name.
   * Used after login to determine what the user can access.
   */
  getRoleData(role: any) {
    const form = { role, id: 0 };
    return this.http.post(this.apiRoleUrl + 'GetRoleData', form)
      .pipe(catchError(this.handleError));
  }

  /**
   * Unified login method — determines the endpoint based on the payload:
   * - If `otp` is present → uses the LoginEmail endpoint (Google/email sign-in)
   * - If `pin` is present → uses the LoginPin endpoint (password sign-in)
   */
  login(condition: any) {
    const endpoint = condition.otp !== undefined ? 'LoginEmail' : 'LoginPin';
    return this.http.post<any>(this.apiUrl + endpoint, condition)
      .pipe(
        map((res: any) => res?.data ?? res),
        catchError(this.handleError)
      );
  }

  /** Sends a one-time password to the given mobile number. */
  sendLoginOtp(mobileNo: string) {
    return this.http.post<any>(this.apiUrl + 'SendLoginOtp', { mobileNo })
      .pipe(catchError(this.handleError));
  }

  /** Validates the OTP entered by the user for the given mobile number. */
  validateOtp(mobileNo: string, otp: string) {
    return this.http.post<any>(this.apiUrl + 'ValidateOtp', { mobileNo, otp })
      .pipe(catchError(this.handleError));
  }

  /** Validates an email + token (used for Google sign-in flow). */
  ValidateEmail(emailId: string, token: string) {
    return this.http.post<any>(this.apiUrl + 'ValidateEmail', { emailId, token })
      .pipe(
        map((res: any) => res?.data ?? res),
        catchError(this.handleError)
      );
  }

  /** Emails a password reset code. Resolves to "success" (also for unknown emails) or an error text. */
  forgotPassword(emailId: string) {
    return this.http.post<any>(this.apiUrl + 'ForgotPassword', { emailId })
      .pipe(
        map((res: any) => res?.data ?? res),
        catchError(this.handleError)
      );
  }

  /** Checks a reset code: "success", "Invalid code", "Code expired" or "Too many attempts...". */
  verifyResetCode(emailId: string, code: string) {
    return this.http.post<any>(this.apiUrl + 'VerifyResetCode', { emailId, code })
      .pipe(
        map((res: any) => res?.data ?? res),
        catchError(this.handleError)
      );
  }

  /** Sets a new password using a valid reset code. Resolves to "success" or an error text. */
  resetPassword(emailId: string, code: string, password: string) {
    return this.http.post<any>(this.apiUrl + 'ResetPassword', { emailId, code, password })
      .pipe(
        map((res: any) => res?.data ?? res),
        catchError(this.handleError)
      );
  }

  /** Retrieves user info from a JWT token (used for session restore). */
  getTokenUserInfo(token: string) {
    return this.http.post<any>(this.apiUrl + 'GetTokenUserInfo', { token })
      .pipe(catchError(this.handleError));
  }
}
