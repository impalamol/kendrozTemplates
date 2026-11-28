import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { DialogModule } from 'primeng/dialog';
import { Enquiry } from '../../core/model';

@Component({
  selector: 'app-enquiry-form',
  imports: [FormsModule, DialogModule, TranslateModule],
  templateUrl: './enquiry-form.component.html',
})
export class EnquiryFormComponent {

  @Input() products: any[] = [];

  @Output() close = new EventEmitter<void>();
  @Output() submit = new EventEmitter<Enquiry>();

  showDialog = false;
  formData: Enquiry = {};

  open(): void {
    this.formData = {};
    this.showDialog = true;
  }

  submitForm(form: NgForm): void {
    if (form.invalid) return;

    this.submit.emit(this.formData);
    this.showDialog = false;
    form.resetForm();
  }

  cancel(): void {
    this.showDialog = false;
    this.close.emit();
  }
}
