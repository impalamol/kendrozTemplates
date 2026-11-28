import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Blog } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { BlogsService } from '../blogs.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { BlogStore } from '../blogs.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class BlogsBaseViewComponent extends BaseViewComponent<Blog> {
    override navigatePath = 'blogs';

    override stepsData = ['blogs.form_detail.fields.Step1'];
    readonly store = inject(BlogStore);
    constructor(
        public blogsService: BlogsService
    ) {
        super(blogsService);
        this.setStore(this.store);

    }
    createForm(id: string, isDialog: boolean = false) {
        this.viewId = id;
        this.isDialog = isDialog;

        if (id) {
            this.getData(id);
        }

    }

    override edit() {
        BaseService.helperService.routeNavigate(this.navigatePath + '/edit/' + this.item.id);
    }
}



@Component({
    selector: 'app-blogs-view',
    templateUrl: './blogs-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class BlogsViewComponent extends BlogsBaseViewComponent implements OnInit {
    blogForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override blogsService: BlogsService
    ) {
        super(blogsService);
    }

    ngOnInit() {
        let id = '';
        const idText = this.route.snapshot.paramMap.get('id')!;
        if (idText) {
            id = idText;
        }
        this.createForm(id);
        this.bindSteps();
    }
}


@Component({
    templateUrl: './blogs-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class BlogsViewDialogComponent extends BlogsBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override blogsService: BlogsService
    ) {
        super(blogsService);
    }

    ngOnInit() {

        const id = this.config.data.id;
        this.createForm(id, true);
        this.bindSteps();
    }

    override navigateHome() {
        this.ref.close('refresh');
    }
}
