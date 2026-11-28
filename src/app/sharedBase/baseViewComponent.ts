import { Directive, DestroyRef, effect, inject, PLATFORM_ID } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BaseModel } from './modelInterface';
import { ConfirmationService, MenuItem, MessageService } from 'primeng/api';
import { BaseService } from './baseService';
import { isPlatformBrowser } from '@angular/common';

@Directive()
export abstract class BaseViewComponent<T extends BaseModel> {
  hasRouteId = true;
  hasUserFilter = false;
  allowNullItem = false;
  isDialog = false;
  viewId: string = '';

  item: T = {} as T;
  private destroyRef = inject(DestroyRef);
  mindate = new Date();
  navigatePath = '';
  messageService: MessageService;
  confirmationService: ConfirmationService;
  itemsStep!: MenuItem[];
  stepNo = 1;
  stepsData: string[] = [];
  storeBase: any;
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  constructor(public service: BaseService<T>) {
    this.messageService = inject(MessageService);
    this.confirmationService = inject(ConfirmationService);
    effect(() => {
      if (this.viewId && this.storeBase && this.storeBase.item.dataStatus() === 'loaded') {
        this.item = this.storeBase.item.value();
      }
    });
  }

  setStore(store: any): void {
    this.storeBase = store;
  }

  bindDropDown(): void { }

  onDataLoad(_item: T): void { }

  getData(id: string): void {
    this.storeBase?.getItem(id);
  }

  delete(): void {
    this.confirmationService.confirm({
      message: 'Do you want to delete this record?',
      header: 'Delete Confirmation',
      icon: 'pi pi-info-circle',
      accept: () => {
        this.service.delete(this.item.id as number)
          .pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
            this.messageService.add({ key: 'crudToast', severity: 'success', summary: 'Success', detail: 'Removed successfully' });
            this.navigateHome();
          });
      }
    });
  }

  downloadPdf(): void {
    this.service.downloadPdf('' + this.viewId).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(fileData => {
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

  edit(): void {
    const path = this.hasRouteId
      ? this.navigatePath + '/edit/' + this.item.id
      : this.navigatePath + '/edit';
    BaseService.helperService.routeNavigate(path);
  }

  navigate(val: string): void {
    BaseService.helperService.routeNavigate(val);
  }

  bindSteps(): void {
    this.itemsStep = this.stepsData.map((step, index) => ({
      label: step,
      command: () => { this.stepNo = index; }
    }));
  }

}
