import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SimpleChange, signal } from '@angular/core';
import { Subject, of } from 'rxjs';

import { AuthSystemComponent } from './auth-system.component';
import { HelperService } from '../../shared/helperService';
import { LoginsService } from '../../core/service';
import { BaseService } from '../../sharedBase/baseService';
import { LoginStore } from './login.store';
import { TranslateModule } from '@ngx-translate/core';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeStore() {
  const isUserLoggedIn = signal(false);
  const userInfo = signal<any>(null);
  const loginInfoSig = signal<any>(null);
  const roleList = signal<any[]>([]);
  const error = signal<any>(null);
  const loading = signal(false);

  const loginInfo = Object.assign(loginInfoSig, { isUserLoggedIn, userInfo, roleList, error, loading });

  return {
    loginInfo,
    login: vi.fn(),
    getRoleData: vi.fn(),
    getLoginInfo: vi.fn(),
    // expose signals so tests can mutate them
    _signals: { isUserLoggedIn, userInfo, loginInfoSig, roleList, error },
  };
}

// ---------------------------------------------------------------------------
// Suite
// ---------------------------------------------------------------------------

describe('AuthSystemComponent', () => {
  let fixture: ComponentFixture<AuthSystemComponent>;
  let component: AuthSystemComponent;

  let mockHelper: any;
  let mockLogins: any;
  let mockStore: ReturnType<typeof makeStore>;

  async function setup(type = '', isAuthPage = false) {
    mockStore = makeStore();

    mockHelper = {
      isMobile: false,
      routeNavigate: vi.fn(),
      navigateAfterLogin: vi.fn(),
      enumDataList: [],
    };

    mockLogins = {
      sendLoginOtp: vi.fn().mockReturnValue(of('OTP sent')),
      validateOtp: vi.fn().mockReturnValue(of('success:OK')),
      ValidateEmail: vi.fn().mockReturnValue(of('success:OK')),
      loginEmail: vi.fn().mockReturnValue(of({})),
    };

    // Ensure BaseService.helperService getter resolves to our mock
    BaseService.setHelperService(mockHelper);

    TestBed.configureTestingModule({
      imports: [AuthSystemComponent, TranslateModule.forRoot()],
      providers: [
        { provide: LoginStore, useValue: mockStore },
        { provide: HelperService, useValue: mockHelper },
        { provide: LoginsService, useValue: mockLogins },
      ],
    });

    await TestBed.compileComponents();

    fixture = TestBed.createComponent(AuthSystemComponent);
    component = fixture.componentInstance;
    component.type = type;
    component.isAuthPage = isAuthPage;
  }

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  // ─── component creation ───────────────────────────────────────────────────

  describe('component creation', () => {
    it('should create', async () => {
      await setup();
      fixture.detectChanges();
      expect(component).toBeTruthy();
    });
  });

  // ─── default properties ───────────────────────────────────────────────────

  describe('default properties', () => {
    it('type defaults to empty string', async () => {
      await setup();
      expect(component.type).toBe('');
    });

    it('isAuthPage defaults to false', async () => {
      await setup();
      expect(component.isAuthPage).toBe(false);
    });

    it('mobileNo defaults to empty string', async () => {
      await setup();
      expect(component.mobileNo).toBe('');
    });

    it('loadComponent-like flags start false', async () => {
      await setup();
      expect(component.emailVerify).toBe(false);
      expect(component.mobileVerify).toBe(false);
      expect(component.otpVerify).toBe(false);
      expect(component.register).toBe(false);
      expect(component.rememberme).toBe(false);
    });

    it('googleClientId is set', async () => {
      await setup();
      expect(component.googleClientId).toBeTruthy();
    });

    it('currentYear is the current year', async () => {
      await setup();
      expect(component.currentYear).toBe(new Date().getFullYear().toString());
    });
  });

  // ─── ngOnInit / syncViewState ─────────────────────────────────────────────

  describe('ngOnInit', () => {
    it('sets isShowLogin=true when type is "login"', async () => {
      await setup('login');
      fixture.detectChanges();
      expect(component.isShowLogin).toBe(true);
    });

    it('sets isShowLogin=false when type is not "login"', async () => {
      await setup('register');
      fixture.detectChanges();
      expect(component.isShowLogin).toBe(false);
    });

    it('sets showMobileView from helperService.isMobile (false)', async () => {
      mockHelper = { isMobile: false, routeNavigate: vi.fn() };
      await setup();
      fixture.detectChanges();
      expect(component.showMobileView).toBe(false);
    });

    it('sets showMobileView from helperService.isMobile (true)', async () => {
      await setup();
      mockHelper.isMobile = true;
      fixture.detectChanges();
      // isMobile is read at ngOnInit/syncViewState call time
      component.ngOnInit();
      expect(component.showMobileView).toBe(true);
    });
  });

  // ─── ngOnChanges ─────────────────────────────────────────────────────────

  describe('ngOnChanges', () => {
    it('re-evaluates isShowLogin when type changes to "login"', async () => {
      await setup();
      fixture.detectChanges();
      component.type = 'login';
      component.ngOnChanges({ type: new SimpleChange('', 'login', false) });
      expect(component.isShowLogin).toBe(true);
    });

    it('re-evaluates isShowLogin when type changes away from "login"', async () => {
      await setup('login');
      fixture.detectChanges();
      component.type = 'other';
      component.ngOnChanges({ type: new SimpleChange('login', 'other', false) });
      expect(component.isShowLogin).toBe(false);
    });

    it('does NOT call syncViewState when type key is absent in changes', async () => {
      await setup('login');
      fixture.detectChanges();
      const spy = vi.spyOn(component as any, 'syncViewState');
      component.ngOnChanges({}); // no 'type' key
      expect(spy).not.toHaveBeenCalled();
    });
  });

  // ─── route() ─────────────────────────────────────────────────────────────

  describe('route()', () => {
    it('delegates to helperService.routeNavigate', async () => {
      await setup();
      component.route('/products');
      expect(mockHelper.routeNavigate).toHaveBeenCalledWith('/products');
    });
  });

  // ─── onGoogleSigninSuccess() ──────────────────────────────────────────────

  describe('onGoogleSigninSuccess()', () => {
    const googleData = {
      givenName: 'John',
      familyName: 'Doe',
      email: 'john@example.com',
      idToken: 'token123',
    };

    it('sets socialUser and authUserData from the incoming data', async () => {
      await setup();
      component.onGoogleSigninSuccess(googleData);
      expect(component.socialUser).toEqual(googleData);
      expect(component.authUserData).toEqual(googleData);
    });

    it('sets firstName, lastName, fullName from givenName/familyName', async () => {
      await setup();
      component.onGoogleSigninSuccess(googleData);
      expect(component.firstName).toBe('John');
      expect(component.lastName).toBe('Doe');
      expect(component.fullName).toBe('John Doe');
    });

    it('sets emailId and emailToken', async () => {
      await setup();
      component.onGoogleSigninSuccess(googleData);
      expect(component.emailId).toBe('john@example.com');
      expect(component.emailToken).toBe('token123');
    });

    it('sets isLoggedin to true when data is provided', async () => {
      await setup();
      component.onGoogleSigninSuccess(googleData);
      expect(component.isLoggedin).toBe(true);
    });

    it('calls validateEmail() when selectedvalue is empty', async () => {
      await setup();
      mockLogins.ValidateEmail = vi.fn().mockReturnValue(of('success:OK'));
      component.selectedvalue = '';
      component.onGoogleSigninSuccess(googleData);
      expect(mockLogins.ValidateEmail).toHaveBeenCalled();
    });

    it('does NOT call validateEmail() when selectedvalue is set', async () => {
      await setup();
      mockLogins.ValidateEmail = vi.fn().mockReturnValue(of('success:OK'));
      component.selectedvalue = 'something';
      component.onGoogleSigninSuccess(googleData);
      expect(mockLogins.ValidateEmail).not.toHaveBeenCalled();
    });
  });

  // ─── sendOtp() ────────────────────────────────────────────────────────────

  describe('sendOtp()', () => {
    it('does NOT call loginsService when mobileNo.length < 10', async () => {
      await setup();
      component.mobileNo = '12345';
      component.sendOtp();
      expect(mockLogins.sendLoginOtp).not.toHaveBeenCalled();
    });

    it('calls loginsService.sendLoginOtp with mobileNo when length is 10', async () => {
      await setup();
      component.mobileNo = '9876543210';
      component.sendOtp();
      expect(mockLogins.sendLoginOtp).toHaveBeenCalledWith('9876543210');
    });

    it('sets otpVerify=true and otpFail=false when OTP is sent successfully', async () => {
      await setup();
      mockLogins.sendLoginOtp = vi.fn().mockReturnValue(of('OTP sent'));
      component.mobileNo = '9876543210';
      component.otpFail = true;
      component.sendOtp();
      expect(component.otpVerify).toBe(true);
      expect(component.otpFail).toBe(false);
    });

    it('does not update otpVerify when response is not "OTP sent"', async () => {
      await setup();
      mockLogins.sendLoginOtp = vi.fn().mockReturnValue(of('Error'));
      component.mobileNo = '9876543210';
      component.otpVerify = false;
      component.sendOtp();
      expect(component.otpVerify).toBe(false);
    });
  });

  // ─── validateOtp() ────────────────────────────────────────────────────────

  describe('validateOtp()', () => {
    it('does NOT call loginsService when any OTP digit is missing', async () => {
      await setup();
      component.mobileNo = '9876543210';
      component.otpNum1 = '1'; component.otpNum2 = '2'; component.otpNum3 = ''; component.otpNum4 = '4';
      component.validateOtp();
      expect(mockLogins.validateOtp).not.toHaveBeenCalled();
    });

    it('does NOT call loginsService when mobileNo length is not 10', async () => {
      await setup();
      component.mobileNo = '12345';
      component.otpNum1 = '1'; component.otpNum2 = '2'; component.otpNum3 = '3'; component.otpNum4 = '4';
      component.validateOtp();
      expect(mockLogins.validateOtp).not.toHaveBeenCalled();
    });

    it('resets otpFail to false before validating', async () => {
      await setup();
      mockLogins.validateOtp = vi.fn().mockReturnValue(of('success:OK'));
      component.mobileNo = '9876543210';
      component.otpNum1 = '1'; component.otpNum2 = '2';
      component.otpNum3 = '3'; component.otpNum4 = '4';
      component.otpFail = true;
      component.validateOtp();
      expect(component.otpFail).toBe(false);
    });

    it('sets mobileVerify=true and register=true on "success:Not Register"', async () => {
      await setup();
      mockLogins.validateOtp = vi.fn().mockReturnValue(of('success:Not Register'));
      component.mobileNo = '9876543210';
      component.otpNum1 = '1'; component.otpNum2 = '2';
      component.otpNum3 = '3'; component.otpNum4 = '4';
      component.validateOtp();
      expect(component.emailVerify).toBe(false);
      expect(component.mobileVerify).toBe(true);
      expect(component.register).toBe(true);
    });

    it('calls login() when status is success but not Not Register', async () => {
      await setup();
      mockLogins.validateOtp = vi.fn().mockReturnValue(of('success:Registered'));
      component.mobileNo = '9876543210';
      component.otpNum1 = '1'; component.otpNum2 = '2';
      component.otpNum3 = '3'; component.otpNum4 = '4';
      component.validateOtp();
      expect(component.otpVerify).toBe(true);
      expect(component.emailVerify).toBe(false);
      expect(mockStore.login).toHaveBeenCalled();
    });

    it('sets otpFail=true on failure response', async () => {
      await setup();
      mockLogins.validateOtp = vi.fn().mockReturnValue(of('fail:Bad OTP'));
      component.mobileNo = '9876543210';
      component.otpNum1 = '1'; component.otpNum2 = '2';
      component.otpNum3 = '3'; component.otpNum4 = '4';
      component.validateOtp();
      expect(component.otpFail).toBe(true);
    });
  });

  // ─── validateEmail() ──────────────────────────────────────────────────────

  describe('validateEmail()', () => {
    it('sets emailVerify=true and register=true on "success:Not Register"', async () => {
      await setup();
      mockLogins.ValidateEmail = vi.fn().mockReturnValue(of('success:Not Register'));
      component.emailId = 'a@b.com';
      component.emailToken = 'tok';
      component.validateEmail();
      expect(component.emailVerify).toBe(true);
      expect(component.mobileVerify).toBe(false);
      expect(component.register).toBe(true);
    });

    it('calls login() and sets emailVerify=true on success with existing account', async () => {
      await setup();
      mockLogins.ValidateEmail = vi.fn().mockReturnValue(of('success:Registered'));
      component.emailId = 'a@b.com';
      component.emailToken = 'tok';
      component.validateEmail();
      expect(component.otpVerify).toBe(false);
      expect(component.emailVerify).toBe(true);
      expect(mockStore.login).toHaveBeenCalledWith({ emailId: 'a@b.com', otp: 'tok' });
    });
  });

  // ─── login() ─────────────────────────────────────────────────────────────

  describe('login()', () => {
    it('logs in through the store with emailId and emailToken as the OTP', async () => {
      await setup();
      component.emailId = 'test@test.com';
      component.emailToken = 'mytoken';
      component.login();
      expect(mockStore.login).toHaveBeenCalledWith({ emailId: 'test@test.com', otp: 'mytoken' });
      expect(component.isLoginSuccess).toBe(true);
    });
  });

  // ─── pinLogin() ───────────────────────────────────────────────────────────

  describe('pinLogin()', () => {
    it('calls store.login when both emailId and password are set', async () => {
      await setup();
      component.emailId = 'user@test.com';
      component.password = 'Pass@1234';
      component.pinLogin();
      expect(mockStore.login).toHaveBeenCalledWith({ emailId: 'user@test.com', pin: 'Pass@1234' });
    });

    it('does NOT call store.login when emailId is empty', async () => {
      await setup();
      component.emailId = '';
      component.password = 'Pass@1234';
      component.pinLogin();
      expect(mockStore.login).not.toHaveBeenCalled();
    });

    it('does NOT call store.login when password is empty', async () => {
      await setup();
      component.emailId = 'user@test.com';
      component.password = '';
      component.pinLogin();
      expect(mockStore.login).not.toHaveBeenCalled();
    });
  });

  // ─── closePopup() ────────────────────────────────────────────────────────

  describe('closePopup()', () => {
    it('emits false on activeTabName', async () => {
      await setup();
      const emitted: boolean[] = [];
      component.activeTabName.subscribe(v => emitted.push(v));
      component.closePopup();
      expect(emitted).toEqual([false]);
    });
  });

  // ─── forgot / reset password ─────────────────────────────────────────────

  describe('sendResetCode()', () => {
    const validForm = { invalid: false } as any;

    it('does nothing when the form is invalid', async () => {
      await setup();
      mockLogins.forgotPassword = vi.fn();
      component.emailId = 'a@b.com';
      component.sendResetCode({ invalid: true } as any);
      expect(mockLogins.forgotPassword).not.toHaveBeenCalled();
    });

    it('moves to the reset view when the code is sent', async () => {
      await setup();
      mockLogins.forgotPassword = vi.fn().mockReturnValue(of('success'));
      component.emailId = ' a@b.com ';
      component.sendResetCode(validForm);
      expect(mockLogins.forgotPassword).toHaveBeenCalledWith('a@b.com');
      expect(component.activeView()).toBe('resetPass');
      expect(component.isEmailSent).toBe(true);
      expect(component.isLoading).toBe(false);
    });

    it('shows the matching error and stays on the view otherwise', async () => {
      await setup();
      mockLogins.forgotPassword = vi.fn().mockReturnValue(of('Please wait a minute before requesting another code'));
      component.activeView.set('forgotPass');
      component.emailId = 'a@b.com';
      component.sendResetCode(validForm);
      expect(component.resetError()).toBe('auth.forgotPass.waitBeforeResend');
      expect(component.activeView()).toBe('forgotPass');
    });
  });

  describe('verifyResetCode()', () => {
    it('does nothing until all 4 digits are entered', async () => {
      await setup();
      mockLogins.verifyResetCode = vi.fn();
      component.otpNum1 = '1';
      component.verifyResetCode();
      expect(mockLogins.verifyResetCode).not.toHaveBeenCalled();
    });

    it('shows the new password form on success', async () => {
      await setup();
      mockLogins.verifyResetCode = vi.fn().mockReturnValue(of('success'));
      component.emailId = 'a@b.com';
      [component.otpNum1, component.otpNum2, component.otpNum3, component.otpNum4] = ['1', '2', '3', '4'];
      component.verifyResetCode();
      expect(mockLogins.verifyResetCode).toHaveBeenCalledWith('a@b.com', '1234');
      expect(component.isOtpVerified).toBe(true);
      expect(component.otp).toBe('1234');
    });

    it('shows an error for a wrong code', async () => {
      await setup();
      mockLogins.verifyResetCode = vi.fn().mockReturnValue(of('Invalid code'));
      [component.otpNum1, component.otpNum2, component.otpNum3, component.otpNum4] = ['1', '2', '3', '4'];
      component.verifyResetCode();
      expect(component.isOtpVerified).toBe(false);
      expect(component.resetError()).toBe('auth.resetPass.otpInvalid');
    });
  });

  describe('resetPassword()', () => {
    const validForm = { invalid: false } as any;

    it('rejects mismatched passwords without calling the API', async () => {
      await setup();
      mockLogins.resetPassword = vi.fn();
      component.password = 'Valid@123';
      component.confirmPassword = 'Other@123';
      component.resetPassword(validForm);
      expect(component.resetError()).toBe('auth.register.passwordMismatch');
      expect(mockLogins.resetPassword).not.toHaveBeenCalled();
    });

    it('rejects a weak password without calling the API', async () => {
      await setup();
      mockLogins.resetPassword = vi.fn();
      component.password = component.confirmPassword = 'weak';
      component.resetPassword(validForm);
      expect(component.resetError()).toBe('auth.register.passwordWeak');
      expect(mockLogins.resetPassword).not.toHaveBeenCalled();
    });

    it('opens the success dialog when the password is changed', async () => {
      await setup();
      mockLogins.resetPassword = vi.fn().mockReturnValue(of('success'));
      component.emailId = 'a@b.com';
      component.otp = '1234';
      component.password = component.confirmPassword = 'Valid@123';
      component.resetPassword(validForm);
      expect(mockLogins.resetPassword).toHaveBeenCalledWith('a@b.com', '1234', 'Valid@123');
      expect(component.showPasswordResetDialog()).toBe(true);
    });

    it('asks for the code again when it has expired', async () => {
      await setup();
      mockLogins.resetPassword = vi.fn().mockReturnValue(of('Code expired'));
      component.isOtpVerified = true;
      component.password = component.confirmPassword = 'Valid@123';
      component.resetPassword(validForm);
      expect(component.resetError()).toBe('auth.resetPass.codeExpired');
      expect(component.isOtpVerified).toBe(false);
    });
  });

  it('onPasswordResetDialogClose() returns to the login view', async () => {
    await setup();
    component.activeView.set('resetPass');
    component.showPasswordResetDialog.set(true);
    component.onPasswordResetDialogClose();
    expect(component.showPasswordResetDialog()).toBe(false);
    expect(component.activeView()).toBe('login');
  });

  // ─── togglePassword() ────────────────────────────────────────────────────

  describe('togglePassword()', () => {
    it('flips showPassword from false to true', async () => {
      await setup();
      expect(component.showPassword).toBe(false);
      component.togglePassword();
      expect(component.showPassword).toBe(true);
    });

    it('flips showPassword back to false on second call', async () => {
      await setup();
      component.togglePassword();
      component.togglePassword();
      expect(component.showPassword).toBe(false);
    });
  });

  // ─── toggleForgetPass() ──────────────────────────────────────────────────

  describe('toggleForgetPass()', () => {
    it('switches between the login and forgot-password views', async () => {
      await setup();
      expect(component.activeView()).toBe('login');
      component.toggleForgetPass();
      expect(component.activeView()).toBe('forgotPass');
      component.toggleForgetPass();
      expect(component.activeView()).toBe('login');
    });

    it('opens the forgot-password view from the reset view, clearing the form', async () => {
      await setup();
      component.activeView.set('resetPass');
      component.emailId = 'a@b.com';
      component.password = 'Secure@123';
      component.toggleForgetPass();
      expect(component.activeView()).toBe('forgotPass');
      expect(component.emailId).toBe('');
      expect(component.password).toBe('');
    });
  });

  // ─── toggleResetPass() ───────────────────────────────────────────────────

  describe('toggleResetPass()', () => {
    it('switches between the login and reset-password views', async () => {
      await setup();
      component.toggleResetPass();
      expect(component.activeView()).toBe('resetPass');
      component.toggleResetPass();
      expect(component.activeView()).toBe('login');
    });

    it('opens the reset view from the forgot-password view, clearing the form', async () => {
      await setup();
      component.activeView.set('forgotPass');
      component.emailId = 'a@b.com';
      component.toggleResetPass();
      expect(component.activeView()).toBe('resetPass');
      expect(component.emailId).toBe('');
    });
  });

  // ─── isPasswordValid() ───────────────────────────────────────────────────

  describe('isPasswordValid()', () => {
    it('returns true for a fully-valid password', async () => {
      await setup();
      component.password = 'Secure@123';
      expect(component.isPasswordValid()).toBe(true);
    });

    it('returns false when password is too short', async () => {
      await setup();
      component.password = 'Sc@1';
      expect(component.isPasswordValid()).toBe(false);
    });

    it('returns false when missing uppercase letter', async () => {
      await setup();
      component.password = 'secure@123';
      expect(component.isPasswordValid()).toBe(false);
    });

    it('returns false when missing lowercase letter', async () => {
      await setup();
      component.password = 'SECURE@123';
      expect(component.isPasswordValid()).toBe(false);
    });

    it('returns false when missing number', async () => {
      await setup();
      component.password = 'Secure@abc';
      expect(component.isPasswordValid()).toBe(false);
    });

    it('returns false when missing special character', async () => {
      await setup();
      component.password = 'Secure1234';
      expect(component.isPasswordValid()).toBe(false);
    });
  });

  // ─── constructor effect — loginInfo ──────────────────────────────────────

  describe('constructor effect', () => {
    it('goes back to where the user came from and closes once logged in', async () => {
      await setup();
      const closed = vi.fn();
      component.activeTabName.subscribe(closed);
      mockStore._signals.isUserLoggedIn.set(true);
      fixture.detectChanges();
      TestBed.flushEffects();
      expect(mockHelper.navigateAfterLogin).toHaveBeenCalled();
      expect(closed).toHaveBeenCalledWith(false);
    });

    it('sets isLoginSuccess=false when store has an error', async () => {
      await setup();
      component.isLoginSuccess = true;
      mockStore._signals.error.set({ message: 'Invalid credentials' });
      fixture.detectChanges();
      TestBed.flushEffects();
      expect(component.isLoginSuccess).toBe(false);
    });

    it('does NOT navigate when user is NOT logged in', async () => {
      await setup();
      fixture.detectChanges();
      TestBed.flushEffects();
      expect(mockHelper.navigateAfterLogin).not.toHaveBeenCalled();
    });
  });
});
