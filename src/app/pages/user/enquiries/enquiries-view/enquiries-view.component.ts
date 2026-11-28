import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Enquiry } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { EnquiriesService } from '../enquiries.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { EnquiryStore } from '../enquiries.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class EnquiriesBaseViewComponent extends BaseViewComponent<Enquiry> {
    override navigatePath = 'enquiries';

    override stepsData = ['enquiries.form_detail.fields.Step1'];
    readonly store = inject(EnquiryStore);
    constructor(
        public enquiriesService: EnquiriesService
    ) {
        super(enquiriesService);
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
    selector: 'app-enquiries-view',
    templateUrl: './enquiries-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class EnquiriesViewComponent extends EnquiriesBaseViewComponent implements OnInit {
    enquiryForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override enquiriesService: EnquiriesService
    ) {
        super(enquiriesService);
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
    templateUrl: './enquiries-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class EnquiriesViewDialogComponent extends EnquiriesBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override enquiriesService: EnquiriesService
    ) {
        super(enquiriesService);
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
