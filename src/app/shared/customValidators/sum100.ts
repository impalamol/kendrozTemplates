import { Directive, Input } from '@angular/core';
import { AbstractControl, ValidationErrors, NG_VALIDATORS, Validator } from '@angular/forms';

@Directive({
  selector: '[sum100]',
  providers: [{ provide: NG_VALIDATORS, useExisting: Sum100Validator, multi: true }]
})
export class Sum100Validator implements Validator {
  @Input("sum100") controlList:any[] = [];
  validate(control: AbstractControl): ValidationErrors | null {
    let value = control.value;
    let sum = 0;
    const form: any = control['parent'];
    this.controlList.forEach((ctrl:any) => {
      if (form.controls[ctrl]) {
        sum = sum + form.controls[ctrl].value;
        // form.controls[ctrl].markAsTouched();

      }
    });
    if (sum) {
      if (sum != 100) {
        return {
          sum100: {
            data: value
          }
        }
      }
    }
    return null;
  }
}
