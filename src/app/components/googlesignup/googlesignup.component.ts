import { AfterViewInit, Component, ElementRef, EventEmitter, Input, Output, ViewChild, inject } from '@angular/core';
import { GoogleAuthService } from '../../core/google-signin.service';

@Component({
  selector: 'app-googlesignup',
  imports: [],
  templateUrl: './googlesignup.component.html',
})
export class GooglesignupComponent implements AfterViewInit {

  @Input() clientId = '';
  @Output() onSigninSuccess = new EventEmitter();

  @ViewChild('googleBtn') googleBtn!: ElementRef<HTMLElement>;

  private readonly auth = inject(GoogleAuthService);

  ngAfterViewInit(): void {
    this.auth.showButton(this.clientId, this.googleBtn.nativeElement, this.onSigninSuccess);
  }
}
