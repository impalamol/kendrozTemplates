import { ChangeDetectorRef, Directive, DestroyRef, ElementRef, effect, inject, PLATFORM_ID, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NgForm } from '@angular/forms';
import { BaseModel } from './modelInterface';
import { ConfirmationService, MenuItem, MessageService } from 'primeng/api';
import { BaseService } from './baseService';
import moment from 'moment';
import { Observable, of } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';

@Directive()
export abstract class BaseEditComponent<T extends BaseModel> {

  hasUserFilter = false;
  type = 'Request';
  allowNullItem = false;
  enableSuccessDialog = true;
  enableSuccessToast = true;
  showSuccessDialog = false;
  isDialog = false;
  editId: string = '';

  itemsStep!: MenuItem[];
  stepsData: string[] = [];
  stepsValidateControls: any = [];
  stepNo = 1;

  item: T = {} as T;
  model: T = {} as T;
  private destroyRef = inject(DestroyRef);
  mindate = new Date();
  navigatePath = '';
  messageService: MessageService;
  confirmationService: ConfirmationService;
  loading = false;
  showError = false;
  @ViewChild('itemForm') itemForm: NgForm | any;
  requestSuccessDialog = false;
  storeBase: any;
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly elementRef = inject(ElementRef);
  constructor(public service: BaseService<T>) {
    this.messageService = inject(MessageService);
    this.confirmationService = inject(ConfirmationService);

    effect(() => {
      // Always read the signal FIRST so Angular registers it as a reactive
      // dependency even when editId is still empty on the first effect run.
      const dataStatus = this.storeBase?.item?.dataStatus();
      if (this.editId && this.storeBase && dataStatus === 'loaded') {

        this.item = this.storeBase.item.value();
        this.setDateCalenderValues(this.item);
        this.model = { ...this.item };
        this.bindDropDown();
        // Explicitly schedule a change detection pass. Needed because withFetch()
        // + eventCoalescing can deliver HTTP callbacks outside Angular's zone,
        // leaving the view stale until the next user interaction.
        this.cdr.markForCheck();
      }
    });
  }

  setStore(store: any): void {
    this.storeBase = store;
  }

  getData(id: string): void {
    this.storeBase?.getItem(id);
  }

  bindDropDown(): void { }

  setDateCalenderValues(item: any): any {
    return item;
  }

  onSelectDate(date: moment.MomentInput, controlName: string): void {
    (this.model as any)[controlName] = moment(date).format();
  }

  onClearDate(_date: moment.MomentInput, controlName: string): void {
    (this.model as any)[controlName] = null;
  }

  selectDropdown(data: any, controlName: string): void {
    (this.model as any)[controlName] = data.value.id;
    (this.model as any)[controlName + 'Label'] = data.value.name;
  }

  selectDropdownEnum(data: any, controlName: string, setName = false): void {
    (this.model as any)[controlName] = setName ? data.value.name : data.value.value;
    (this.model as any)[controlName + 'Label'] = data.value.name;
  }

  selectRadioEnum(data: any, controlName: string, setName = false): void {
    (this.model as any)[controlName] = setName ? data.value.name : data.value;
    if (this.item.hasOwnProperty(controlName + 'Label')) {
      (this.model as any)[controlName + 'Label'] = data.name;
    }
  }

  selectMultiData(data: any, controlName: string): void {
    (this.model as any)[controlName] = data.value.map((i: { id: any; }) => i.id).join(',');
    if (this.item.hasOwnProperty(controlName + 'Label')) {
      (this.model as any)[controlName + 'Label'] = data.value.map((i: { name: any; }) => i.name).join(',');
    }

  }

  preSubmit(itemValue: T): T {
    return itemValue;
  }

  formSubmit(): void {
    this.itemForm.form.markAllAsTouched();
    if (this.itemForm.valid) {
      this.submit();
    } else {
      this.scrollToFirstInvalidControl();
    }
  }

  scrollToFirstInvalidControl(): void {
    if (!this.isBrowser) return;
    const firstInvalidControl: HTMLElement | null =
      this.elementRef.nativeElement.querySelector('.ng-invalid:not(form)');
    firstInvalidControl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    firstInvalidControl?.focus?.();
  }

  submit(): void {
    if (!this.itemForm.valid) return;

    let itemValue = { ...this.item, ...this.model } as T;
    itemValue = this.preSubmit(itemValue);
    if ('publish' in itemValue) {
      (itemValue as any)['publish'] = 'Submit';
    }
    if (itemValue.id) {
      this.update(itemValue);
    } else {
      this.add(itemValue);
    }
  }

  bindSteps(): void {
    this.itemsStep = this.stepsData.map((step, index) => ({
      label: step,
      command: () => { this.stepNo = index; }
    }));
  }

  validateCustomControl(): boolean {
    return true;
  }

  validateNext(): boolean {
    const controls = this.stepsValidateControls[this.stepNo - 1].split(',');
    const valid = (controls.length > 0 && controls[0])
      ? BaseService.helperService.checkValidControls(this.itemForm, controls)
      : true;
    return valid && this.validateCustomControl();
  }

  prev(): void {
    if (this.stepNo > 0) {
      this.stepNo--;
    }
  }

  next(): void {
    this.draft(this.model).subscribe(data => {
      this.model = { ...data };
      if (this.stepNo < this.itemsStep.length) {
        this.stepNo++;
      }
    });
  }

  draft(item: T): Observable<T> {
    if (!('publish' in item)) {
      return of({ ...item } as T);
    }
    this.loading = true;
    return new Observable(observer => {
      this.service.draft(item, this.hasUserFilter)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe((data: any) => {
          this.item = this.model = item = { ...data } as T;
          observer.next({ ...data });
          observer.complete();
        });
    });
  }

  getToastMessage(_actionType: string): string {
    return '';
  }

  onSuccess(actionType: string): void {
    if (this.enableSuccessToast) {
      let message = this.getToastMessage(actionType);
      if (!message) {
        const verb = actionType === 'add' ? 'added' : actionType === 'update' ? 'updated' : actionType === 'delete' ? 'deleted' : '';
        message = `${this.type} ${verb} Successfully.`;
      }
      this.messageService.add({ key: 'crudToast', severity: 'success', summary: 'Success', detail: message });
    }
    this.loading = false;
    if (this.enableSuccessDialog) {
      this.showSuccessDialog = true;
    } else {
      this.navigateHome();
    }
  }

 add(item: T): void {
    this.loading = true;
    this.service.add(item, this.hasUserFilter)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.storeBase?.reloadList?.();
          this.loading = false;
          if (this.enableSuccessDialog) {
            this.showSuccessDialog = true;
          } else {
            this.navigateHome();
          }
        },
        error: (error: any) => {
          this.loading = false;
          const detail = error.error.errors[0].message || 'Something went wrong. Please try again.';
          this.messageService.add({ severity: 'error', summary: 'Error', detail });
        }
      });
  }

  delete(): void {
    this.confirmationService.confirm({
      message: 'Do you want to delete this record?',
      header: 'Delete Confirmation',
      icon: 'pi pi-info-circle',
      accept: () => {
        this.service.delete(this.item.id as number, this.hasUserFilter)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe(() => {
            this.storeBase?.reloadList?.();
            this.navigateHome();
          });
      }
    });
  }


  update(item: T): void {
    this.loading = true;
    this.service.update(item, this.hasUserFilter)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          if (this.storeBase && this.storeBase.clearItem) {
          this.storeBase.clearItem();
        }
        if (this.storeBase && this.storeBase.reloadList) {
          this.storeBase.reloadList();
        }
          this.loading = false;
          if (this.enableSuccessDialog) {
            this.showSuccessDialog = true;
          } else {
            this.navigateHome();
          }
        },
        error: (error: any) => {
          this.loading = false;
          const detail = error.error.errors[0].message || 'Something went wrong. Please try again.';
          this.messageService.add({ severity: 'error', summary: 'Error', detail });
        }
      });
  }

  downloadPdf(): void {
    this.service.downloadPdf('' + this.editId).subscribe(fileData => {
      const blob = new Blob([fileData as any]);
      this.saveExportFile(blob, this.item.name + '.pdf');
    });
  }

  saveExportFile(blob: Blob, fileName: string): void {
    if (!this.isBrowser) return;
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.download = fileName;
    link.click();
    window.URL.revokeObjectURL(link.href);
  }

  navigateHome(): void {
    BaseService.helperService.routeNavigate(this.navigatePath);
  }

  navigate(val: string): void {
    BaseService.helperService.routeNavigate(val);
  }

  accept(): void {
    this.requestSuccessDialog = false;
    this.itemForm.reset();
  }

}
