import { BaseModel } from './modelInterface';
import { OnInit, AfterViewInit, ViewChild, Output, EventEmitter, ElementRef, Input, Directive, effect, inject, PLATFORM_ID } from '@angular/core';
import { Table } from 'primeng/table';
import { ConfirmationService, MenuItem, MessageService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { BaseService } from './baseService';
import { HelperServiceBase } from './helperService';
import { LookupServiceBase } from './lookupService';
import { FormGroup } from '@angular/forms';
import moment from 'moment';
import { TranslateService } from '@ngx-translate/core';
import { StorageService } from '../core/storage.service';
import { isPlatformBrowser } from '@angular/common';

@Directive()
export abstract class ListComponent<T extends BaseModel> implements OnInit, AfterViewInit {
  query: any;
  title = '';
  pageNo: number = 1;
  viewMode: string = 'grid';
  currentPageReportTemplate: string = '';
  hasUserFilter = false;
  abstract typeName: string;
  searchKey = '';
  hideDataTable: boolean = false;
  displaySortDialog!: boolean;
  displayFilterDialog!: boolean;
  filterShow = 'first';
  searchForm: FormGroup | any;
  itemSearch: T = {} as T;
  modelSearch: T = {} as T;
  loading = false;
  deleteItem: T = {} as T;
  dataLoad = false;
  requestPlan = false;
  showDeleteConfirm: boolean = false;
  showDeleteMessage = false;
  showAdvancedSearch: boolean = false;
  @Output() rowsSelection = new EventEmitter();
  @Input() selectedColumns: any[] = [];
  @Input() actions: string[] = ['add', 'edit', 'view', 'delete', 'pop_add', 'pop_view', 'export', 'pop_edit', 'import'];
  @Input() orderColumns: string[] = [];
  storeBase: any;
  tableFilters: any;
  searchRowFilter: any = {};
  search: any = {};

  createForm(): void {
    this.itemSearch = {} as T;
    this.modelSearch = { ...this.itemSearch };
    this.bindDropDown();
  }

  private _listData: T[] = [];
  selectedRows: T[] = [];
  public cols: any[] = [];
  currentRoute = '';
  globalSearch = '';
  filter = '';
  showTable = false;
  messageService: MessageService;
  confirmationService: ConfirmationService;
  helperService: HelperServiceBase;
  translate: TranslateService;
  dialogService: DialogService;
  storageService: StorageService;
  items: MenuItem[];
  visibleColumnsPopup: boolean = false;
  calendarLastLogin: any = null;
  filteredRows: T[] = [];
  filterData: T[] = [];
  lookupService: LookupServiceBase;
  private readonly isBrowser: boolean;
  document: Document | undefined;
  @ViewChild('filter', { static: false }) filterInput: ElementRef | any;
  @ViewChild('dataTable', { static: false }) public dataTable: Table | any;
  @ViewChild('dataTable', { read: ElementRef }) dataTableElement: ElementRef | any;

  @Output() refresh = new EventEmitter();
  @Output() dataLoadComplete = new EventEmitter();
  @Output() gridExportServer = new EventEmitter();
  @Output() gridRowsSelection = new EventEmitter();
  @Input() showSelect = 'multiple';

  @Input() get listData(): T[] {
    return this._listData;
  }
  set listData(value: T[]) {
    if (value) {
      this.filteredRows = this._listData = value;
      this.onDataLoadComplete();
    }
  }

  constructor(public service: BaseService<T>, public elementRef: ElementRef) {
    this.messageService = inject(MessageService);
    this.confirmationService = inject(ConfirmationService);
    this.helperService = inject(HelperServiceBase);
    this.translate = inject(TranslateService);
    this.dialogService = inject(DialogService);
    this.lookupService = inject(LookupServiceBase);
    this.storageService = inject(StorageService);
    this.isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

    effect(() => {
      if (this.storeBase && this.storeBase.list.dataStatus() === 'Loaded') {
        this.filteredRows = this.storeBase.list?.entities();
        this.onDataLoadComplete();
      }
      this.getTableSearchData();
    });
    this.items = [
      { label: 'Add', icon: 'pi pi-plus', command: () => this.navigateTo('add') },
      { label: 'Export Excel', icon: 'pi pi-file-excel', command: () => this.downloadFile() },
      { label: 'Import', icon: 'pi pi-upload', command: () => this.navigateTo('import') },
      { label: 'Refresh', icon: 'pi pi-refresh', command: () => this.reload(true) },
      { separator: true },
    ];
  }

  onPageChange(event: number): void {
    this.pageNo = event;
    if (this.isBrowser) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  changeLang(lang: string): void {
    this.storageService.setItem('selectedLang', lang);
    this.translate.setFallbackLang(lang);
  }

  clearListSearch(type: 'search' | 'table' | 'both'): void {
    this.storeBase.clearListSearch(type);
    if (type === 'table') { this.searchRowFilter = {}; }
    if (type === 'search') { this.search = {}; this.searchData(); }
  }

  changeView(view: string): void { this.viewMode = view; }

  searchData(): void {
    this.storeBase.clearListSearch('table');
    this.searchRowFilter = {};
    this.storeBase.reloadList();
  }

  setListSearch(): void {
    this.storeBase.setListSearch(this.search);
    this.searchData();
  }
  isColumnVisible(field: string): boolean {
    return this.selectedColumns.some(col => col.field === field);
  }

  closeColumnsPopup(): void { this.visibleColumnsPopup = false; }

  onSelectAllChange(event: any): void {
    this.cols.forEach(col => col.selected = event.checked);
  }

  onFilterInput(event: Event, field: string): void {
    const inputElement = event.target as HTMLInputElement | null;
    const filterValue = inputElement?.value || '';
    this.dataTable.filter(filterValue, field, 'contains');
  }

  onFilterSelect(filterValue: any, field: string, type: string): void {
    this.dataTable.filter(filterValue, field, type);
  }

  getListFiltered(event: any): void {
    this.storeBase.setTableSearch(event.filters);
  }

  setStore(store: any): void { this.storeBase = store; }

  ngAfterViewInit(): void { }

  ionViewDidEnter(): void {
    this.searchKey = 'Search_' + this.typeName[0].toUpperCase() + this.typeName.substring(1) + 'List';
    this.createForm();
    this.getData(this.search);
    this.onInitComplete();
  }

  getTableSearchData(): void {
    const searchData = this.storeBase.list.search();
    if (searchData) { this.search = searchData; }
    const search = this.storeBase.list.tableSearch();
    if (search) {
      this.hideDataTable = true;
      this.itemSearch = { ...search };
      this.showTable = true;
      this.searchRowFilter = { ...search.searchRowFilter };

      setTimeout(() => {
        this.filterInput.nativeElement.value = search.filter;
        this.dataTable.filterGlobal(search.filter, 'contains');
        this.filterGridRow(search.searchRowFilter);
        this.dataTable.sortField = search.sortField;
        this.dataTable.sortOrder = search.sortOrder;
        this.dataTable.rows = search.rows;
        setTimeout(() => {
          this.hideDataTable = false;
          this.dataTable.first = search.first;
          setTimeout(() => {
            const body = this.elementRef.nativeElement.querySelectorAll('.appUserList');
            body.scrollTop = search.top;
            body.scrollLeft = search.left;
          }, 300);
        }, 300);
      }, 100);
    }
  }

  filterGridRow(searchRowFilter: any): void {
    Object.keys(searchRowFilter).forEach(key => {
      if (searchRowFilter[key]) {
        this.dataTable.filter(searchRowFilter[key], key, 'contains');
      }
    });
  }

  setTableSearchInfo(): void {

    const body = this.elementRef.nativeElement.querySelectorAll('div.appUserListHeading');

    const info = {
      sortField: this.dataTable?.sortField,
      sortOrder: this.dataTable?.sortOrder,
      first: this.dataTable?.first,
      rows: this.dataTable?.rows,
      filter: this.filterInput?.nativeElement.value,
      top: body?.scrollTop,
      left: body?.scrollLeft,
      searchRowFilter: this.searchRowFilter
    };
    this.storeBase.setTableSearch(info);
  }

  ngOnInit(): void {
    if (!this.actions.length) {
      this.actions = ['add', 'edit', 'delete', 'view', 'pop_add', 'pop_view', 'pop_edit', 'export'];
    }
    this.ionViewDidEnter();
    this.onInitComplete();
  }

  onDataLoadComplete(): void { }

  onSelectionChange(selection: any[]): void {
    this.gridRowsSelection.emit(selection);
  }

  abstract getComponentForDialog(type: string): any;
  abstract getDialogHeaderText(item: T, type: string): any;

  showPopup(item: T, type: string): void {
    const headerText = this.getDialogHeaderText(item, type);
    const ref = this.dialogService.open(this.getComponentForDialog(type), {
      data: { id: item ? item.id : 0 },
      header: headerText,
      width: '90%',
      height: 'auto'
    });
    ref?.onClose.subscribe((data: any) => {
      if (data) { this.refresh.emit('refresh'); }
    });
  }

  openItem(item: any, action: string): void {
    this.setTableSearchInfo();
    if (action.startsWith('pop_')) {
      this.showPopup(item, action);
    } else {
      switch (action) {
        case 'edit': this.helperService.routeNavigate(this.currentRoute + '/edit/' + item.id); break;
        case 'add':  this.helperService.routeNavigate(this.currentRoute + '/add/' + 0); break;
        case 'view': this.helperService.routeNavigate(this.currentRoute + '/' + item.id); break;
      }
    }
  }

  deleteConfirm(deleteData: T): void {
    this.deleteItem = deleteData;
    this.showDeleteConfirm = true;
  }

  onPostDelete(deleteData: T): void {
    this.deleteItem = deleteData;
    this.showDeleteMessage = true;
    this.showDeleteConfirm = false;
    setTimeout(() => { this.showDeleteMessage = false; }, 1000);
    this.messageService.add({ key: 'crudToast', severity: 'success', summary: 'Success', detail: 'Removed successfully' });
  }

  delete(deleteData: any): void {
    this.loading = true;
    this.service.delete(deleteData.id as number).subscribe(() => {
      this.loading = false;
      this.reload();
      this.onPostDelete(deleteData);
      this.messageService.add({ key: 'crudToast', severity: 'success', summary: 'Success', detail: 'Deleted successfully' });
    });
  }

  remove(deleteData: any): void {
    this.service.remove(deleteData.id as number).subscribe(() => {
      this.reload();
      this.onPostDelete(deleteData);
      this.messageService.add({ key: 'crudToast', severity: 'success', summary: 'Success', detail: 'Deleted successfully' });
    });
  }

  onDelete(_deleteData: T): void { }

  exportGridServer(): void { this.gridExportServer.emit('export-grid'); }

  onInitComplete(): void { }

  bindDropDown(): void { }

  selectDropdown(data: any, controlName: string): void {
    this.searchForm.get(controlName).setValue(data.value.id);
    this.searchForm.get(controlName + 'Label')?.setValue(data.value.name);
  }

  selectDropdownEnum(data: any, controlName: string): void {
    this.searchForm.get(controlName).setValue(data.value.value);
    this.searchForm.get(controlName + 'Label')?.setValue(data.value.name);
  }

  onSelectDate(date: moment.MomentInput, controlName: string): void {
    this.searchForm.get(controlName).setValue(moment(date).format());
  }

  selectMultiData(data: { value: { id: any }[] }, controlName: string): void {
    this.searchForm.get(controlName).setValue(data.value.map((i: { id: any }) => i.id).join(','));
  }

  getData(search: any, _refresh = false): void {
    this.setRoleCondition();
    this.storeBase?.loadList(search);
  }

  setRoleCondition(): void {
    const roleCondition = BaseService.helperService.roleDataList.filter(a => a.name === this.typeName);
    if (this.storeBase && roleCondition.length && roleCondition[0].dbStatus) {
      this.storeBase?.setRoleCondition(roleCondition[0].dbStatus);
    }
  }

  submitSearch(): void {
    if (this.searchForm.valid) {
      this.search = { ...this.search, ...this.searchForm.value } as T;
      this.getData(this.search);
    }
  }

  reload(_refresh = false): void { this.storeBase.reloadList(); }

  onRowsSelection(selection: any): void { this.rowsSelection.emit(selection); }

  downloadFile(): void {
    this.service.exportExcel(this.search, this.orderColumns).subscribe(fileData => {
      const blob = new Blob([fileData as any]);
      this.saveExportFile(blob, this.typeName + '.xlsx');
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

  navigate(val: string): void { this.helperService.routeNavigate(val); }

  navigateTo(route: string): void { this.helperService.routeNavigate(this.currentRoute + '/' + route); }
}
