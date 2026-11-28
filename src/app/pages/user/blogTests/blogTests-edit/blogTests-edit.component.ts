import { Component, OnInit, inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { BlogTest } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { BlogTestsService } from '../blogTests.service';
import { BaseEditComponent } from '../../../../sharedBase/baseEditComponent';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { LookupService } from '../../../../shared/lookupService';
import { AppInjectorBase } from '../../../../sharedBase/app-injector.service';
import { SharedModule } from '../../../../shared/shared.module';
import { BlogTestStore } from '../blogTests.store';

export class BlogTestsBaseEditComponent extends BaseEditComponent<BlogTest> {
    override navigatePath = 'blogTests';
    override type = 'BlogTest'

    override stepsData = ['blogTests.form_detail.fields.Step1'];
    override stepsValidateControls = ['name,slug,image,blogDate,isActive,shortDescription,longDescription,blogCategoryId,tags'];

    listBlogCategory: any[] = [];
    selectedBlogCategory: any = null;
    calendarBlogDate: Date|null = null;
    lookupService: LookupService;
    readonly store = inject(BlogTestStore);
    constructor(
        public blogTestsService: BlogTestsService
    ) {
        super(blogTestsService);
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
        const item: BlogTest = {};
        item.isActive = true;
        return this.getDefaultModel(item);
    }

    override preSubmit(itemValue: BlogTest) {
        return itemValue;
    }

    preNext(): void {

    }

    getDefaultModel(item: BlogTest) {
        return item;
    }

    override bindDropDown() {
        this.lookupService.getData('BlogCategory', true).subscribe(list => {
            this.listBlogCategory = list;
            if (this.item && this.item.blogCategoryId) {
                const selectedList = list.filter((a: any) => a.id == this.item.blogCategoryId);
                if (selectedList.length) {
                    this.selectedBlogCategory = selectedList[0];
                }
            }
        });
    }

    override setDateCalenderValues(item: any) {
        if (item.blogDate) {
            this.calendarBlogDate = new Date(item.blogDate);
        }
        return item;
    }
}



@Component({
    selector: 'app-blogTests-edit',
    templateUrl: './blogTests-edit.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class BlogTestsEditComponent extends BlogTestsBaseEditComponent implements OnInit {
    blogTestForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override blogTestsService: BlogTestsService
    ) {
        super(blogTestsService);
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
    templateUrl: './blogTests-edit.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class BlogTestsEditDialogComponent extends BlogTestsBaseEditComponent implements OnInit {
    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override blogTestsService: BlogTestsService
    ) {
        super(blogTestsService);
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
