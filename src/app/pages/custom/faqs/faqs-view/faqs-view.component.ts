import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Faq } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { FaqsService } from '../faqs.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { FaqStore } from '../faqs.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class FaqsBaseViewComponent extends BaseViewComponent<Faq> {
    override navigatePath = 'faqs';

    override stepsData = ['faqs.form_detail.fields.Step1'];
    readonly store = inject(FaqStore);
    constructor(
        public faqsService: FaqsService
    ) {
        super(faqsService);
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
    selector: 'app-faqs-view',
    templateUrl: './faqs-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class FaqsViewComponent extends FaqsBaseViewComponent implements OnInit {
    faqForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override faqsService: FaqsService
    ) {
        super(faqsService);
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
    templateUrl: './faqs-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class FaqsViewDialogComponent extends FaqsBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override faqsService: FaqsService
    ) {
        super(faqsService);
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
