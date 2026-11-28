import { BaseModel } from './modelInterface';
import { OnInit, AfterViewInit, ViewChild, Input, Directive, inject, PLATFORM_ID } from '@angular/core';
import { Table } from 'primeng/table';
import { ConfirmationService, MessageService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { BaseService } from './baseService';
import { HelperServiceBase } from './helperService';
import { LookupServiceBase } from './lookupService';
import { isPlatformBrowser } from '@angular/common';

@Directive()
export abstract class ImportComponent<T extends BaseModel> implements OnInit, AfterViewInit {
  title = '';
  hasUserFilter = false;
  abstract typeName: string;
  itemForm:any={};
  importDataList: any[] = [];
  importCheckData: any = null;
  importAllow = false;
  validFile = false;

  loadingValidate = false;
  importValidateComplete = false;

  loadingSync = false;
  importSyncComplete = false;

  public cols: any[] = [];
  currentRoute = '';

  showTable = false;

  messageService: MessageService;
  confirmationService: ConfirmationService;
  helperService: HelperServiceBase;
  dialogService: DialogService;

  lookupService: LookupServiceBase;
  searchRowFilter: any = {};
  model: any = {};
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  @ViewChild('dataTable', { static: false }) public dataTable: Table | any;
  @Input() selectedColumns: any[] = [];

  constructor(public service: BaseService<T>) {
    this.messageService = inject(MessageService);
    this.confirmationService = inject(ConfirmationService);
    this.helperService = inject(HelperServiceBase);
    this.dialogService = inject(DialogService);
    this.lookupService = inject(LookupServiceBase);
  }

  ngAfterViewInit(): void { }

  ionViewDidEnter(): void {
    this.getImportCheckData();
    this.onInitComplete();
  }

  isColumnVisible(field: string): boolean {
    return this.selectedColumns.some(col => col.field === field);
  }

  ngOnInit(): void {
    this.ionViewDidEnter();
  }

  onDataLoadComplete(): void { }

  onInitComplete(): void { }

  bindDropDown(): void { }
  onFilterInput(event: Event, field: string): void {
    const inputElement = event.target as HTMLInputElement | null;
    const filterValue = inputElement?.value || '';
    this.dataTable.filter(filterValue, field, 'contains');
  }

  onFilterSelect(filterValue: any, field: string, type: string): void {
    this.dataTable.filter(filterValue, field, type);
  }
  getImportCheckData(): void {
    this.service.checkImportData().subscribe(data => {
      if (data && data.length > 0) {
        this.importCheckData = data[0];
        this.importAllow = false;
      } else {
        this.importCheckData = null;
        this.importAllow = true;
      }
    });
  }

  getImporData(): void {
    if (!this.model.importFile) { return; }
    const files = JSON.parse(this.model.importFile);
    if (!files?.length) { return; }
    const file = files[0];

    this.loadingValidate = true;
    this.service.getImportData(file).subscribe(data => {
      this.importDataList = data;
      const inValidFile = this.importDataList.some(
        d => d.remark != null || d.importRemark?.length > 2
      );
      this.validFile = !inValidFile;
      this.loadingValidate = false;
      this.importValidateComplete = true;
    });
  }

  syncImporData(): void {
    if (!this.model.importFile) { return; }
    const files = JSON.parse(this.model.importFile);
    if (!files?.length) { return; }
    const file = files[0];

    this.loadingSync = true;
    this.service.syncImportData(file).subscribe(() => {
      this.importSyncComplete = true;
      this.loadingSync = false;
    });
  }

  downloadImportTemplateFile(needSampleData: any): void {
    this.service.importExcel(needSampleData).subscribe((fileData: any) => {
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

  goto(url: string): void {
    this.helperService.routeNavigate(url);
  }
}
