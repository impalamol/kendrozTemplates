import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Testimonial } from '../../../../core/model';
import { ActivatedRoute } from '@angular/router';
import { TestimonialsService } from '../testimonials.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { TestimonialStore } from '../testimonials.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class TestimonialsBaseViewComponent extends BaseViewComponent<Testimonial> {
    override navigatePath = 'testimonials';

    override stepsData = ['testimonials.form_detail.fields.Step1'];
    readonly store = inject(TestimonialStore);
    constructor(
        public testimonialsService: TestimonialsService
    ) {
        super(testimonialsService);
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
    selector: 'app-testimonials-view',
    templateUrl: './testimonials-view.component.html',    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule]
})
export class TestimonialsViewComponent extends TestimonialsBaseViewComponent implements OnInit {
    testimonialForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override testimonialsService: TestimonialsService
    ) {
        super(testimonialsService);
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
    templateUrl: './testimonials-view.component.html',
    standalone: true,
    imports: [SharedModule]
})
export class TestimonialsViewDialogComponent extends TestimonialsBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override testimonialsService: TestimonialsService
    ) {
        super(testimonialsService);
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
