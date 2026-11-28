import { BaseModel } from './modelInterface';
import {
  OnInit,
  AfterViewInit,
  ElementRef,
  Directive,
  DestroyRef,
  OnDestroy,
  effect,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ConfirmationService, MessageService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { BaseService } from './baseService';
import { HelperServiceBase } from './helperService';
import { LookupServiceBase } from './lookupService';

@Directive()
export abstract class HomeComponent<T extends BaseModel>
  implements OnInit, AfterViewInit, OnDestroy
{
  title = '';
  abstract typeName: string;

  listHomeCommonData: any = null;
  listHomeUserData: any = null;
  listHtmlData: any = null;
  currentRoute = '';
  dataLoadComplete = false;

  listHomeAllProduct: any = null;
  listHomeAllTrendingProduct: any = null;
  listHomeAllCrop: any = null;
  listHomeAllOfferedProduct: any = null;
  listHomeAllCropDisease: any = null;

  messageService: MessageService;
  confirmationService: ConfirmationService;
  helperService: HelperServiceBase;
  dialogService: DialogService;

  lookupService: LookupServiceBase;
  private destroyRef = inject(DestroyRef);

  homeType = 'default';
  dataType = 'admin';

  public removeEventListener: (() => void) | undefined;
  storeBase: any;

  constructor(public service: BaseService<T>, public elementRef: ElementRef) {
    this.messageService = inject(MessageService);
    this.confirmationService = inject(ConfirmationService);
    this.helperService = inject(HelperServiceBase);
    this.dialogService = inject(DialogService);
    this.lookupService = inject(LookupServiceBase);

    effect(() => {
      if (this.storeBase && this.storeBase.home.dataStatus() === 'Loaded') {
        this.listHomeCommonData = this.storeBase.home.homeCommonData();
        this.listHomeUserData = this.storeBase.home.homeUserData();
        this.listHtmlData = this.storeBase.home.homeHtmlData()?.htmlData;
        this.prepareDynamicHtmlData();
        this.dataLoadComplete = true;
        this.onDataLoadComplete();
      }
    });
  }

  setStore(store: any): void {
    this.storeBase = store;
  }

  ngAfterViewInit(): void { }

  ionViewDidEnter(): void {
    this.onInitComplete();
  }

  ngOnInit(): void {
    // this.getData(false);
    this.ionViewDidEnter();
  }

  onDataLoadComplete(): void { }

  prepareDynamicHtmlData(): void { }

  abstract getComponentForDialog(type: string): any;
  abstract getDialogHeaderText(item: T, type: string): any;

  showPopup(item: T, type: string): void {
    const headerText = this.getDialogHeaderText(item, type);
    const ref = this.dialogService.open(this.getComponentForDialog(type), {
      data: { id: item ? item.id : 0 },
      header: headerText,
      width: '90%',
      height: 'auto',
    });
    ref?.onClose.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data: any) => {
      if (data) { this.reloadHomeData(null); }
    });
  }

  openItem(item: any, action: string): void {
    if (action.startsWith('pop_')) {
      this.showPopup(item, action);
    } else {
      switch (action) {
        case 'edit': this.helperService.routeNavigate(this.currentRoute + '/edit/' + item.id); break;
        case 'add':  this.helperService.routeNavigate(this.currentRoute + '/edit/' + 0); break;
        case 'view': this.helperService.routeNavigate(this.currentRoute + '/' + item.id); break;
      }
    }
  }

  onDelete(deleteData: T): void {
    this.confirmationService.confirm({
      accept: () => {
        this.service.delete(deleteData.id as number)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe(() => { this.reloadHomeData(null); });
      }
    });
  }

  onInitComplete(): void { }

  getData(_reload: boolean): void {
    if (this.storeBase) {
      const params = { type: this.homeType, pageType: this.dataType, condition: null };
      this.storeBase?.loadHome(params);
    }
  }

  reloadHomeData(_event: any): void {
    this.storeBase?.reloadHome();
  }

  public ngOnDestroy(): void {
    this.removeEventListener?.();
  }

  navigate(val: string): void {
    this.helperService.routeNavigate(val);
  }
}
