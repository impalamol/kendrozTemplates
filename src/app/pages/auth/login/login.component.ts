import { Component, OnInit } from '@angular/core';
import { HelperService } from '../../../shared/helperService';
import { LoginsService } from '../../../core/service';
import { AppUser } from '../../../core/model';
import { SharedModule } from '../../../shared/shared.module';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './login.component.html',
})
export class LoginComponent implements OnInit {

  mobileNo = '';
  emailId = '';
  emailToken = '';
  rememberme = false;
  emailVerify = false;
  mobileVerify = false;
  otpVerify = false;
  register = false;
  otpNum1 = '';
  otpNum2 = '';
  otpNum3 = '';
  otpNum4 = '';
  firstName = '';
  lastName = '';
  birthDate: Date | undefined;
  panNo = '';
  otp = '';
  existDetail = false;
  otpFail = false;
  showMobileView = false;
  isShowLogin = true;
  isForgetPass = false;
  isResetPass = false;
  isLoggedin = false;
  showAuthentication = true;
  showOtpSection = true;
  constructor(
    private helperService: HelperService,
    private loginsService: LoginsService,
  ) {}

  ngOnInit(): void {
    this.showMobileView = this.helperService.isMobile;
  }

  route(path: string): void {
    this.helperService.routeNavigate(path);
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
    if (this.otpNum1 && this.otpNum2 && this.otpNum3 && this.otpNum4 && this.mobileNo.length === 10) {
      const otp = this.otpNum1 + this.otpNum2 + this.otpNum3 + this.otpNum4;
      this.loginsService.validateOtp(this.mobileNo, otp).subscribe(msg => {
        const msgVal = msg.split(':');
        this.otp = otp;
        if (msgVal[0] === 'success') {
          const isNotRegisterd = msgVal[1] === 'Not Register';
          if (isNotRegisterd) {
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
      const msgVal = msg.split(':');
      if (msgVal[0] === 'success') {
        const isNotRegisterd = msgVal[1] === 'Not Register';
        if (isNotRegisterd) {
          this.emailVerify = true;
          this.mobileVerify = false;
          this.register = true;
        } else {
          this.otpVerify = false;
          this.emailVerify = true;
          this.login();
        }
      }
    });
  }

  registerUser(): void {
    const user: AppUser = {
      name: `${this.firstName} ${this.lastName}`.trim(),
      mobile: this.mobileNo,
      email: this.emailId,
      isActive: true,
      isAdmin: false,
    };
  }

  login(): void {}

  setLoginDetals(data: { token: any; expireDate: any; userInfo: any; }): void {
    if (data) {
      this.loginsService.helperSvc.setToken(data.token);
      this.helperService.setExpireToken(JSON.stringify(data.expireDate));
      this.helperService.setLoggedInUserInfo(JSON.stringify(data.userInfo));
      this.loginsService.helperSvc.navigateAfterLogin();
    }
  }

  createAccount(): void {
    this.showAuthentication = !this.showAuthentication;
  }

  showOtp(): void {
    this.showOtpSection = !this.showOtpSection;
  }

}
