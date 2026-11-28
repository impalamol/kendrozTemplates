import { Component, OnInit, Input, Output, EventEmitter, forwardRef, inject, PLATFORM_ID, booleanAttribute } from '@angular/core';
import { AbstractControl, ControlValueAccessor, FormControl, NG_VALIDATORS, NG_VALUE_ACCESSOR, FormsModule, ValidationErrors, Validator } from '@angular/forms';
import { isPlatformBrowser } from '@angular/common';
import { RadioButtonModule } from 'primeng/radiobutton';
import { FileUploadModule } from 'primeng/fileupload';
import { DialogModule } from 'primeng/dialog';
import { environment } from '../../../environments/environment';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-file-upload',
  templateUrl: './file-upload.component.html',
  imports: [RadioButtonModule, FormsModule, FileUploadModule, DialogModule, TranslateModule],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => FileUploadComponent),
      multi: true
    },
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => FileUploadComponent),
      multi: true
    }
  ]
})
export class FileUploadComponent implements OnInit, ControlValueAccessor, Validator {
  @Input() public service: any;
  @Input() public accept = '';
  @Input() public multiple = '';
  @Input() public filesJson: string | undefined;
  @Input() public showImage = false;
  @Input() public editMode = false;
  @Input() public maxFileSize = 52428800;
  @Input() public minFileSize = 1000;
  @Input() public maxFileNumber = 100;
  @Input() public minFileNumber = 0;
  @Input() public controlDefault!: FormControl;
  @Input({ transform: booleanAttribute }) public required = false;
  @Output() OnChange = new EventEmitter<any>();

  uploadedFiles: any[] = [];
  uploadingFiles: any[] = [];
  disabled = false;
  value = '';
  showDefault = false;
  selectedValue = '';
  imageShowDialog = false;
  imageUrl: any;
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  onModelChange: Function = () => { };
  onModelTouched: Function = () => { };
  private onValidatorChange: () => void = () => { };

  ngOnInit() {
    this.showDefault = !!this.controlDefault;
    if (this.showDefault) {
      this.selectedValue = this.controlDefault.value;
    }
  }

  writeValue(value: string): void {
    this.value = value;
    this.uploadedFiles = (value?.length > 10) ? JSON.parse(value) : [];
    this.onValidatorChange();
  }

  registerOnChange(fn: Function): void { this.onModelChange = fn; }
  registerOnTouched(fn: Function): void { this.onModelTouched = fn; }
  setDisabledState(isDisabled: boolean): void { this.disabled = isDisabled; }

  registerOnValidatorChange(fn: () => void): void { this.onValidatorChange = fn; }

  validate(_control: AbstractControl): ValidationErrors | null {
    return (this.required && this.uploadedFiles.length === 0) ? { required: true } : null;
  }

  private emitChange(extra: any = {}) {
    this.value = this.uploadedFiles.length ? JSON.stringify([...this.uploadedFiles]) : '';
    this.onModelChange(this.value);
    this.onValidatorChange();
    this.OnChange.emit({ ...extra, value: [...this.uploadedFiles] });
  }

  fileUpload(event: any) {
    for (const file of event.files) {
      this.uploadingFiles.push(file);
      this.service.fileUpload(file).subscribe((fileInfo: IFileUpload) => {
        this.uploadedFiles.push(fileInfo);
        this.uploadingFiles.splice(this.uploadingFiles.indexOf(file), 1);
        this.emitChange({ originalEvent: event.originalEvent });

        if (this.controlDefault && !this.controlDefault.value) {
          this.setDefaultAttachment(this.uploadedFiles[0]);
          this.selectedValue = this.uploadedFiles[0].filePath;
        }
      });
    }
    event.files.splice(0, event.files.length);
  }

  deleteAttachment(file: IFileUpload) {
    this.uploadedFiles.splice(this.uploadedFiles.indexOf(file), 1);
    this.onModelTouched();
    if (file.filePath === this.selectedValue && this.uploadedFiles[0]) {
      this.setDefaultAttachment(this.uploadedFiles[0]);
      this.selectedValue = this.uploadedFiles[0].filePath;
    }
    this.emitChange();
  }

  downloadFile(file: IFileUpload) {
    this.service.fileDownload(file).subscribe((fileData: BlobPart) => {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([fileData]));
      link.download = file.fileName;
      link.click();
      URL.revokeObjectURL(link.href);
    });
  }

  viewFile(file: any) {
    if (this.isBrowser && this.getImgUrl(file).includes('.pdf')) {
      window.open(environment.apiBaseUrl + 'ImportFiles/' + JSON.parse(file)[0].filePath, '_blank');
    }
  }

  getImgUrl(file: IFileUpload) {
    return environment.apiBaseUrl + 'ImportFiles/' + file.filePath;
  }

  setDefaultAttachment(file: IFileUpload) {
    this.controlDefault.setValue(this.getImgUrl(file));
  }

  clearAllAttachments() {
    this.uploadedFiles = [];
    this.selectedValue = '';
    this.onModelTouched();
    this.emitChange();
  }

}

export interface IFileUpload {
  fileName: string;
  filePath: string;
  type: string;
}

