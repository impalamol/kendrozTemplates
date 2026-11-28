import { Component, Input, OnInit } from '@angular/core';
import { FormControl, FormGroup, ValidationErrors } from '@angular/forms';
import { HelperService } from '../helperService';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-validator',
  templateUrl: './validator.component.html',
  imports: [CommonModule, TranslateModule]
})
export class ValidatorComponent implements OnInit {
  @Input() public control: any;
  @Input() public customName: string | undefined;
  @Input() public prefix: string | undefined;
  @Input() public controlHeader: string | undefined;
  @Input() public customValidation!: { name: string; text: string; };
  public name: string | undefined;
  userInfo: any;
  constructor(
    public translateService: TranslateService,
    public helperService: HelperService,
  ) { }

  public ngOnInit(): void {
    this.userInfo = this.helperService.loggedInUser;
    if (this.controlHeader) {
      this.name = this.controlHeader;
    } else {
      const fieldName = this.customName ? this.customName : this.getControlName();
      this.name = this.translateService.instant(`${this.prefix}.fields.${fieldName}`);
    }

  }

  /**
   * Check if the validator has a custom validation message
   *
   * @param errors
   *
   * @return string
   */
  public message(errors: ValidationErrors | ''): string {
    const properties = Object.keys(errors);
    let customMessage: boolean = false;

    if (this.customValidation) {
      customMessage = (properties.indexOf(this.customValidation.name) > -1);
    }

    return customMessage ? this.customValidation.text : `validators.${properties[0]}`;
  }

  /**
   * Extract control name from formGroup
   *
   * @return string
   */
  public getControlName(): string {
    let controlName: any = null;
    const parent = (this.control as any['parent']);

    if (parent instanceof FormGroup) {
      for (const name in parent.controls) {
        if (this.control === parent.controls[name]) {
          controlName = name;
        }
      }
    }

    return controlName;
  }
}
