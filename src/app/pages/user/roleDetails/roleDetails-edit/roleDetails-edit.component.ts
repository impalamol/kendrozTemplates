import { Component, OnInit, inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { RoleDetail } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { RoleDetailsService } from '../roleDetails.service';
import { BaseEditComponent } from '../../../../sharedBase/baseEditComponent';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { LookupService } from '../../../../shared/lookupService';
import { AppInjectorBase } from '../../../../sharedBase/app-injector.service';
import { SharedModule } from '../../../../shared/shared.module';
import { RoleDetailStore } from '../roleDetails.store';

export class RoleDetailsBaseEditComponent extends BaseEditComponent<RoleDetail> {
    override navigatePath = 'roleDetails';
    override type = 'RoleDetail'

    override stepsData = ['roleDetails.form_detail.fields.Step1'];
    override stepsValidateControls = ['name,roleId,action,hideColumn,status,dbStatus,vendorId'];

    listAction: any[] = [];
    selectedAction: any = null;
    listHideColumn: any[] = [];
    selectedHideColumn: any = null;
    listStatus: any[] = [];
    selectedStatus: any = null;
    listVendor: any[] = [];
    selectedVendor: any = null;

    lookupService: LookupService;
    readonly store = inject(RoleDetailStore);
    constructor(
        public roleDetailsService: RoleDetailsService
    ) {
        super(roleDetailsService);
        this.setStore(this.store);
        this.lookupService = inject(LookupService);
        const injector = AppInjectorBase.getInjector();
    }
    createForm(id: string, isDialog: boolean = false) {
        this.editId = id;
        this.isDialog = isDialog;

        if (id) {
            this.getData(id);
            // this.bindDropDown() => Added in the Subscribe method.
        } else {
            this.item = {};
            const defaultItem = this.getDefaultModelBase();
            this.model = { ...defaultItem };
            this.bindDropDown();
        }

    }

    getDefaultModelBase() {
        const item: RoleDetail = {};

        return this.getDefaultModel(item);
    }

    override preSubmit(itemValue: RoleDetail) {
        return itemValue;
    }

    preNext(): void {

    }

    getDefaultModel(item: RoleDetail) {
        return item;
    }

    override bindDropDown() {
        this.lookupService.getData('Action', true).subscribe(list => {
            this.listAction = list;
            if (this.item && this.item.action) {
                const arrList = this.item.action.split(",");
                const selectedList = list.filter(a => arrList.indexOf("" + a.id) >= 0);
                if (selectedList.length) {
                    this.selectedAction = selectedList;
                }
            }
        });

        this.lookupService.getData('HideColumn', true).subscribe(list => {
            this.listHideColumn = list;
            if (this.item && this.item.hideColumn) {
                const arrList = this.item.hideColumn.split(",");
                const selectedList = list.filter(a => arrList.indexOf("" + a.id) >= 0);
                if (selectedList.length) {
                    this.selectedHideColumn = selectedList;
                }
            }
        });

        this.lookupService.getData('Status', true).subscribe(list => {
            this.listStatus = list;
            if (this.item && this.item.status) {
                const arrList = this.item.status.split(",");
                const selectedList = list.filter(a => arrList.indexOf("" + a.id) >= 0);
                if (selectedList.length) {
                    this.selectedStatus = selectedList;
                }
            }
        });

        this.lookupService.getData('Vendor', true).subscribe(list => {
            this.listVendor = list;
            if (this.item && this.item.vendorId) {
                const selectedList = list.filter((a: any) => a.id == this.item.vendorId);
                if (selectedList.length) {
                    this.selectedVendor = selectedList[0];
                }
            }
        });
    }

    override setDateCalenderValues(item: any) {

        return item;
    }
}



@Component({
    selector: 'app-roleDetails-edit',
    templateUrl: './roleDetails-edit.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class RoleDetailsEditComponent extends RoleDetailsBaseEditComponent implements OnInit {
    roleDetailForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override roleDetailsService: RoleDetailsService
    ) {
        super(roleDetailsService);
    }

    ngOnInit() {
        this.ionViewWillEnter();
        this.bindSteps();
    }
    ionViewWillEnter() {
        // Clear cached item so the store always performs a fresh API fetch.
        // Without this, navigating to the same ID a second time would be
        // silently skipped by withPageItem's dedup filter.
        this.storeBase?.clearItem?.();

        let id = '';
        const idText = this.route.snapshot.paramMap.get('id')!;
        if (idText) {
            id = idText;
        }

        this.createForm(id);
    }
}


@Component({
    templateUrl: './roleDetails-edit.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class RoleDetailsEditDialogComponent extends RoleDetailsBaseEditComponent implements OnInit {
    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override roleDetailsService: RoleDetailsService
    ) {
        super(roleDetailsService);
    }
    ngOnInit() {
        this.ionViewWillEnter();
        this.bindSteps();
    }
    ionViewWillEnter() {

        const id = this.config.data.id;
        this.createForm(id, true);
    }

    override navigateHome() {
        this.ref.close('refresh');
    }
}
