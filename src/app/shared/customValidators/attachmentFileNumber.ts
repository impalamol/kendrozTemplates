import { FormControl, AbstractControl, ValidatorFn, ValidationErrors } from '@angular/forms';

function attachmentFileNumberValidator(min: number, max: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (control.value !== undefined) {
      const files = JSON.parse(control.value);
      if ((isNaN(files.length) || files.length < min || files.length > max)) {
        return { 'attachmentFileNumber': { 'min': min, 'max': max } };
      }
      return null;
    }
    return null;
  };
}
