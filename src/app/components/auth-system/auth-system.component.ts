
import { NgTemplateOutlet } from '@angular/common';
import { Component, ElementRef, ViewChild, effect, EventEmitter, inject, Input, OnChanges, OnInit, Output, signal, SimpleChanges } from '@angular/core';
import { HelperService } from '../../shared/helperService';
import { FormsModule, NgForm } from '@angular/forms';
import { LoginsService } from '../../core/service';
import { BaseService } from '../../sharedBase/baseService';
import { LoginStore } from './login.store';
import { GooglesignupComponent } from '../googlesignup/googlesignup.component';
import { AppUsersService } from '../../pages/custom/appUsers/appUsers.service';
import { AppUser } from '../../core/model';
import { GoogleAuthService } from '../../core/google-signin.service';
import { DialogModule } from 'primeng/dialog';
import { TranslateModule } from '@ngx-translate/core';
import { VariantConfigService } from '../../variant-config.service';

interface GoogleSigninUser {
  givenName: string;
  familyName: string;
  email: string;
  idToken: string;
}

@Component({
  selector: 'app-auth-system',
  templateUrl: './auth-system.component.html',
  imports: [FormsModule, NgTemplateOutlet, GooglesignupComponent, DialogModule, TranslateModule]
})
export class AuthSystemComponent implements OnInit, OnChanges {
  @Output() activeTabName = new EventEmitter<boolean>();
  @Output() closePopups = new EventEmitter<void>();
  @Input() type = '';
  @Input() isAuthPage = false;

  private readonly variantConfig = inject(VariantConfigService);
  // The store's own name from its web template; without one, "Kendroz" stands.
  get brandName(): string {
    return this.variantConfig.vendorName() || 'Kendroz';
  }

  mobileNo = '';
  emailId = '';
  emailToken = '';
  email = '';
  password = '';
  emailVerify = false;
  mobileVerify = false;
  otpVerify = false;
  register = false;
  rememberme = false;
  otpNum1 = '';
  otpNum2 = '';
  otpNum3 = '';
  otpNum4 = '';
  otp = '';
  firstName = '';
  lastName = '';
  fullName = '';
  existDetail = false;
  otpFail = false;
  showMobileView = false;
  isShowLogin = false;
  isForgetPass = false;
  isResetPass = false;
  isLoggedin = false;
  showAuthentication = true;
  showOtpSection = true;
  isLoginSuccess = true;
  isEmailSent = false;
  isLoading = false;
  socialUser: GoogleSigninUser | null = null;
  authUserData: GoogleSigninUser | null = null;
  selectedvalue = '';
  readonly googleClientId = '518742323275-bgcc0l7c74g6r5ftprhibsgpppt1ngqq.apps.googleusercontent.com';
  readonly currentYear = new Date().getFullYear().toString();
  isPasswordSet = false;
  isOtpVerified = false;
  showPassword = false;
  isRegister = false;
  confirmPassword = '';
  agreeTerms = false;
  activeView = signal<'login' | 'register' | 'forgotPass' | 'resetPass'>('login');
  showSuccessDialog = signal(false);
  isNotRegistered = signal(false);
  showUserExistsDialog = signal(false);
  showRegistrationFailedDialog = signal(false);
  registerError = signal<'' | 'mismatch' | 'weak'>('');
  /** Translation key of the forgot/reset password error to show, or ''. */
  resetError = signal('');
  showPasswordResetDialog = signal(false);
  model: any = {};
  readonly store = inject(LoginStore);
  readonly helperService = inject(HelperService);
  readonly loginsService = inject(LoginsService);
  readonly appUserService = inject(AppUsersService);
  readonly googleAuthService = inject(GoogleAuthService);

  @ViewChild('googleRegisterBtn') set googleRegisterBtn(el: ElementRef<HTMLElement> | undefined) {
    if (el) this.googleAuthService.showButton(this.googleClientId, el.nativeElement, { emit: (user: GoogleSigninUser) => this.onGoogleRegister(user) });
  }

  constructor() {
    effect(() => {
      if (this.store.loginInfo.isUserLoggedIn()) {
        this.navigateToHome();
      }

      // Only show error once loading is settled (prevents stale error flash)
      if (!this.store.loginInfo.loading() && this.store.loginInfo.error()) {
        this.isLoginSuccess = false;
      }

      // Clear error message when a new attempt starts
      if (this.store.loginInfo.loading()) {
        this.isLoginSuccess = true;
      }
    });
  }

  ngOnInit(): void {
    this.syncViewState();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['type']) {
      this.syncViewState();
    }
  }

  route(path: string): void {
    this.helperService.routeNavigate(path);
  }

  onGoogleSigninSuccess(data: GoogleSigninUser): void {
    this.authUserData = data;
    this.socialUser = data;
    this.firstName = data.givenName;
    this.lastName = data.familyName;
    this.fullName = `${this.firstName} ${this.lastName}`;
    this.isLoggedin = data !== null;
    this.emailId = data.email;
    this.emailToken = data.idToken;
    if (!this.selectedvalue) {
      this.validateEmail();
    }
  }

  sendOtp(): void {
    if (this.mobileNo.length === 10) {
      this.loginsService.sendLoginOtp(this.mobileNo).subscribe(msg => {
        if (msg === 'OTP sent') {
          this.otpVerify = true;
          this.otpFail = false;
        }
      });
    }
  }

  validateOtp(): void {
    this.otpFail = false;
    const allDigits = this.otpNum1 && this.otpNum2 && this.otpNum3 && this.otpNum4;
    if (allDigits && this.mobileNo.length === 10) {
      const otp = this.otpNum1 + this.otpNum2 + this.otpNum3 + this.otpNum4;
      this.loginsService.validateOtp(this.mobileNo, otp).subscribe(msg => {
        const [status, detail] = msg.split(':');
        this.otp = otp;
        if (status === 'success') {
          if (detail === 'Not Register') {
            this.emailVerify = false;
            this.mobileVerify = true;
            this.register = true;
          } else {
            this.otpVerify = true;
            this.emailVerify = false;
            this.login();
          }
        } else {
          this.otpFail = true;
        }
      });
    }
  }

  validateEmail(): void {
    this.loginsService.ValidateEmail(this.emailId, this.emailToken).subscribe(msg => {
      const [status, detail] = msg.split(':');
      if (status === 'success') {
        if (detail === 'Not Register') {
          this.emailVerify = true;
          this.mobileVerify = false;
          this.register = true;
          this.isNotRegistered.set(true);
        } else {
          this.otpVerify = false;
          this.emailVerify = true;
          this.login();
        }
      }
    });
  }

  login(): void {
    this.isLoginSuccess = true;
    this.store.login({ emailId: this.emailId, otp: this.emailToken });
  }

  pinLogin(): void {
    if (this.emailId && this.password) {
      this.isLoginSuccess = true;
      this.store.login({ emailId: this.emailId, pin: this.password });
    }
  }

  closePopup(): void {
    this.activeTabName.emit(false);
  }

  /** Emails a reset code to emailId and moves to the reset view (also used by "Resend code"). */
  sendResetCode(form?: NgForm): void {
    if (form?.invalid || !this.emailId || this.isLoading) return;

    this.isLoading = true;
    this.resetError.set('');
    this.loginsService.forgotPassword(this.emailId.trim()).subscribe({
      next: status => {
        this.isLoading = false;
        if (status === 'success') {
          this.isEmailSent = true;
          this.isOtpVerified = false;
          this.isPasswordSet = false;
          this.clearOtp();
          this.activeView.set('resetPass');
        } else {
          this.resetError.set(this.resetErrorKey(status));
        }
      },
      error: () => {
        this.isLoading = false;
        this.resetError.set(this.resetErrorKey(''));
      },
    });
  }

  /** Checks the 4-digit code; on success the new password fields are shown. */
  verifyResetCode(): void {
    const code = this.otpNum1 + this.otpNum2 + this.otpNum3 + this.otpNum4;
    if (code.length !== 4 || this.isLoading) return;

    this.isLoading = true;
    this.resetError.set('');
    this.loginsService.verifyResetCode(this.emailId.trim(), code).subscribe({
      next: status => {
        this.isLoading = false;
        if (status === 'success') {
          this.otp = code;
          this.isOtpVerified = true;
          this.isPasswordSet = true;
        } else {
          this.resetError.set(this.resetErrorKey(status));
        }
      },
      error: () => {
        this.isLoading = false;
        this.resetError.set(this.resetErrorKey(''));
      },
    });
  }

  /** Saves the new password with the verified code. */
  resetPassword(form: NgForm): void {
    if (form.invalid || this.isLoading) return;
    if (this.password !== this.confirmPassword) {
      this.resetError.set('auth.register.passwordMismatch');
      return;
    }
    if (!this.isPasswordValid()) {
      this.resetError.set('auth.register.passwordWeak');
      return;
    }

    this.isLoading = true;
    this.resetError.set('');
    this.loginsService.resetPassword(this.emailId.trim(), this.otp, this.password).subscribe({
      next: status => {
        this.isLoading = false;
        if (status === 'success') {
          this.showPasswordResetDialog.set(true);
        } else {
          this.resetError.set(this.resetErrorKey(status));
          // The code is no longer usable (expired / too many tries): ask for it again.
          if (status !== 'Password does not meet the requirements') {
            this.isOtpVerified = false;
            this.isPasswordSet = false;
            this.clearOtp();
          }
        }
      },
      error: () => {
        this.isLoading = false;
        this.resetError.set(this.resetErrorKey(''));
      },
    });
  }

  /** Moves focus to the next OTP box once a digit is typed. */
  onOtpInput(event: Event, next?: HTMLInputElement): void {
    const input = event.target as HTMLInputElement;
    input.value = input.value.replace(/\D/g, '').slice(0, 1);
    if (input.value && next) next.focus();
  }

  onPasswordResetDialogClose(): void {
    this.showPasswordResetDialog.set(false);
    this.resetFormFields();
    this.activeView.set('login');
  }

  /** Translation key for an API status text of the forgot/reset password calls. */
  private resetErrorKey(status: string): string {
    switch (status) {
      case 'Invalid code': return 'auth.resetPass.otpInvalid';
      case 'Code expired': return 'auth.resetPass.codeExpired';
      case 'Too many attempts. Please request a new code': return 'auth.resetPass.tooManyAttempts';
      case 'Please wait a minute before requesting another code': return 'auth.forgotPass.waitBeforeResend';
      case 'Could not send the email. Please try again later': return 'auth.forgotPass.sendFailed';
      case 'Password does not meet the requirements': return 'auth.register.passwordWeak';
      default: return 'auth.forgotPass.genericError';
    }
  }

  private clearOtp(): void {
    this.otp = '';
    this.otpNum1 = '';
    this.otpNum2 = '';
    this.otpNum3 = '';
    this.otpNum4 = '';
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  toggleRegister(): void {
    this.resetFormFields();
    this.activeView.set(this.activeView() === 'register' ? 'login' : 'register');
  }

  registerUser(form?: NgForm): void {
    if (form?.invalid) return;

    // The Google sign-up path has no password form, so only check passwords the user typed.
    if (form) {
      if (this.password !== this.confirmPassword) {
        this.registerError.set('mismatch');
        return;
      }
      if (!this.isPasswordValid()) {
        this.registerError.set('weak');
        return;
      }
    }
    this.registerError.set('');

    // Field names follow the API's AppUserDto; role, admin flag and shop are set by the API.
    const user: AppUser = {
      name: `${this.firstName} ${this.lastName}`.trim(),
      email: this.emailId.trim(),
      mobile: this.mobileNo || this.model.mobile,
      password: this.password || undefined,
      isActive: true,
    };

    this.isLoading = true;
    this.appUserService.registerUser(user).subscribe({
      next: data => {
        this.isLoading = false;
        if (data === 'success') {
          this.resetFormFields();
          this.showSuccessDialog.set(true);
        } else if (data === 'User Already Exists') {
          this.showUserExistsDialog.set(true);
        } else {
          this.showRegistrationFailedDialog.set(true);
        }
      },
      error: () => {
        this.isLoading = false;
        this.showRegistrationFailedDialog.set(true);
      },
    });
  }

  onGoogleRegister(user: GoogleSigninUser) {
    this.authUserData = user;
    this.socialUser = user;
    this.firstName = user.givenName;
    this.lastName = user.familyName;
    this.fullName = this.firstName + ' ' + this.lastName;
    this.isLoggedin = true;
    this.emailId = user.email;
    this.emailToken = user.idToken;
    this.emailVerify = true;
    this.type = 'Email';
    this.validateRegisterEmail();
  }

  validateRegisterEmail() {
    this.loginsService.ValidateEmail(this.emailId, this.emailToken).subscribe({
      next: msg => {
        if (msg === 'success:Register') {
          this.helperService.routeNavigate('login');
        } else {
          this.model.mobile = Math.floor(1000000000 + Math.random() * 9000000000).toString(); // Generate random 10-digit number
          this.registerUser();
        }
      },
      error: err => console.error('ValidateEmail error:', err),
    });
  }

  onSuccessDialogClose(): void {
    this.showSuccessDialog.set(false);
    this.resetFormFields();
    this.activeView.set('login');
  }

  dismissNotRegistered(): void {
    this.isNotRegistered.set(false);
    this.resetFormFields();
    this.activeView.set('register');
  }

  dismissUserExists(): void {
    this.showUserExistsDialog.set(false);
    this.resetFormFields();
    this.activeView.set('login');
  }

  dismissRegistrationFailed(): void {
    this.showRegistrationFailedDialog.set(false);
  }

  hasLowerCase(): boolean { return /[a-z]/.test(this.password); }
  hasUpperCase(): boolean { return /[A-Z]/.test(this.password); }
  hasSpecialChar(): boolean { return /[!@#$%^&*(),.?":{}|<>]/.test(this.password); }
  hasNumber(): boolean { return /[0-9]/.test(this.password); }
  isValidLength(): boolean { return this.password.length >= 8; }

  toggleForgetPass(): void {
    this.resetFormFields();
    this.activeView.set(this.activeView() === 'forgotPass' ? 'login' : 'forgotPass');
  }

  toggleResetPass(): void {
    this.resetFormFields();
    this.activeView.set(this.activeView() === 'resetPass' ? 'login' : 'resetPass');
  }

  isPasswordValid(): boolean {
    const password = this.password;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    const isValidLength = password.length >= 8;
    return hasUpperCase && hasLowerCase && hasNumber && hasSpecialChar && isValidLength;
  }

  private resetFormFields(): void {
    this.emailId = '';
    this.password = '';
    this.confirmPassword = '';
    this.firstName = '';
    this.lastName = '';
    this.mobileNo = '';
    this.email = '';
    this.clearOtp();
    this.agreeTerms = false;
    this.showPassword = false;
    this.isLoginSuccess = true;
    this.registerError.set('');
    this.resetError.set('');
    this.isEmailSent = false;
    this.isOtpVerified = false;
    this.isPasswordSet = false;
  }

  private syncViewState(): void {
    this.isShowLogin = this.type === 'login';
    this.showMobileView = this.helperService.isMobile;
  }

  private navigateToHome(): void {
    this.isLoginSuccess = true;
    BaseService.helperService.navigateAfterLogin();
    this.closePopup();
  }

  /** The shared result-dialog template's button: closes the dialog it was opened for. */
  closeStatus(kind: string): void {
    switch (kind) {
      case 'success':
        return this.onSuccessDialogClose();
      case 'notRegistered':
        return this.dismissNotRegistered();
      case 'userExists':
        return this.dismissUserExists();
      case 'registrationFailed':
        return this.dismissRegistrationFailed();
      case 'passwordReset':
        return this.onPasswordResetDialogClose();
    }
  }
}
