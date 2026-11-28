import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { BlogTest } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { BlogTestsService } from '../blogTests.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { BlogTestStore } from '../blogTests.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class BlogTestsBaseViewComponent extends BaseViewComponent<BlogTest> {
    override navigatePath = 'blogTests';

    override stepsData = ['blogTests.form_detail.fields.Step1'];
    readonly store = inject(BlogTestStore);
    constructor(
        public blogTestsService: BlogTestsService
    ) {
        super(blogTestsService);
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
    selector: 'app-blogTests-view',
    templateUrl: './blogTests-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class BlogTestsViewComponent extends BlogTestsBaseViewComponent implements OnInit {
    blogTestForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override blogTestsService: BlogTestsService
    ) {
        super(blogTestsService);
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
    templateUrl: './blogTests-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class BlogTestsViewDialogComponent extends BlogTestsBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override blogTestsService: BlogTestsService
    ) {
        super(blogTestsService);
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
