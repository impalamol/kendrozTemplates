import { Component, OnInit, inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { AppUser } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { AppUsersService } from '../appUsers.service';
import { BaseEditComponent } from '../../../../sharedBase/baseEditComponent';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { LookupService } from '../../../../shared/lookupService';
import { AppInjectorBase } from '../../../../sharedBase/app-injector.service';
import { SharedModule } from '../../../../shared/shared.module';
import { AppUserStore } from '../appUsers.store';

export class AppUsersBaseEditComponent extends BaseEditComponent<AppUser> {
    override navigatePath = 'appUsers';
    override type = 'AppUser'

    override stepsData = ['appUsers.form_detail.fields.Step1', 'appUsers.form_detail.fields.Step2'];
    override stepsValidateControls = ['name,email,isActive,mobile,vendorId,password,photo,lastLogin,importDataId,defaultLanguage,roleId,isAdmin', 'gender,birthDate'];

    listVendor: any[] = [];
    selectedVendor: any = null;
    listGender: any[] = [];
    selectedGender: any = null;
    listRole: any[] = [];
    selectedRole: any = null;
    calendarBirthDate: Date|null = null;
    calendarLastLogin: Date|null = null;
    lookupService: LookupService;
    readonly store = inject(AppUserStore);
    constructor(
        public appUsersService: AppUsersService
    ) {
        super(appUsersService);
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
        const item: AppUser = {};
        item.isActive = true;
        item.isAdmin = true;
        return this.getDefaultModel(item);
    }

    override preSubmit(itemValue: AppUser) {
        return itemValue;
    }

    preNext(): void {

    }

    getDefaultModel(item: AppUser) {
        return item;
    }

    override bindDropDown() {
        this.lookupService.getData('Vendor', true).subscribe(list => {
            this.listVendor = list;
            if (this.item && this.item.vendorId) {
                const selectedList = list.filter((a: any) => a.id == this.item.vendorId);
                if (selectedList.length) {
                    this.selectedVendor = selectedList[0];
                }
            }
        });

        this.lookupService.getDataEnum('Gender').subscribe(list => {
            this.listGender = list;
            if (this.item?.gender) {
                this.selectedGender = list.find(a => a.value === this.item.gender) ?? null;
            }
        });

        this.lookupService.getData('Role', true).subscribe(list => {
            this.listRole = list;
            if (this.item && this.item.roleId) {
                const selectedList = list.filter((a: any) => a.id == this.item.roleId);
                if (selectedList.length) {
                    this.selectedRole = selectedList[0];
                }
            }
        });
    }

    override setDateCalenderValues(item: any) {
        if (item.birthDate) {
            this.calendarBirthDate = new Date(item.birthDate);
        }
        if (item.lastLogin) {
            this.calendarLastLogin = new Date(item.lastLogin);
        }
        return item;
    }
}



@Component({
    selector: 'app-appUsers-edit',
    templateUrl: './appUsers-edit.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class AppUsersEditComponent extends AppUsersBaseEditComponent implements OnInit {
    appUserForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override appUsersService: AppUsersService
    ) {
        super(appUsersService);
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
    templateUrl: './appUsers-edit.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class AppUsersEditDialogComponent extends AppUsersBaseEditComponent implements OnInit {
    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override appUsersService: AppUsersService
    ) {
        super(appUsersService);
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
