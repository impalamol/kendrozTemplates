import { Component, OnInit, inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Blog } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { BlogsService } from '../blogs.service';
import { BaseEditComponent } from '../../../../sharedBase/baseEditComponent';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { LookupService } from '../../../../shared/lookupService';
import { AppInjectorBase } from '../../../../sharedBase/app-injector.service';
import { SharedModule } from '../../../../shared/shared.module';
import { BlogStore } from '../blogs.store';

export class BlogsBaseEditComponent extends BaseEditComponent<Blog> {
    override navigatePath = 'blogs';
    override type = 'Blog'

    override stepsData = ['blogs.form_detail.fields.Step1'];
    override stepsValidateControls = ['name,slug,image,blogDate,isActive,shortDescription,longDescription,blogCategoryId,vendorId,tags'];

    listBlogCategory: any[] = [];
    selectedBlogCategory: any = null;
    listVendor: any[] = [];
    selectedVendor: any = null;
    calendarBlogDate: Date|null = null;
    lookupService: LookupService;
    readonly store = inject(BlogStore);
    constructor(
        public blogsService: BlogsService
    ) {
        super(blogsService);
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
        const item: Blog = {};
        item.isActive = true;
        return this.getDefaultModel(item);
    }

    override preSubmit(itemValue: Blog) {
        return itemValue;
    }

    preNext(): void {

    }

    getDefaultModel(item: Blog) {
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
        if (item.blogDate) {
            this.calendarBlogDate = new Date(item.blogDate);
        }
        return item;
    }
}



@Component({
    selector: 'app-blogs-edit',
    templateUrl: './blogs-edit.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class BlogsEditComponent extends BlogsBaseEditComponent implements OnInit {
    blogForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override blogsService: BlogsService
    ) {
        super(blogsService);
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
    templateUrl: './blogs-edit.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class BlogsEditDialogComponent extends BlogsBaseEditComponent implements OnInit {
    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override blogsService: BlogsService
    ) {
        super(blogsService);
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
