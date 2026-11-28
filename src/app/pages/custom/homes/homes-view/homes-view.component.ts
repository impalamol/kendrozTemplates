import { Component, OnInit,inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Home } from '../../../../core/model';
import { ActivatedRoute, Router } from '@angular/router';
import { HomesService } from '../homes.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { HomeStore } from '../homes.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class HomesBaseViewComponent extends BaseViewComponent<Home> {
    override navigatePath = 'homes';
    
 override stepsData = [ 'homes.form_detail.fields.Step1'];
    readonly store = inject(HomeStore);
    constructor(
        public homesService: HomesService
    ) {
        super(homesService);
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
    selector: 'app-homes-view',
    templateUrl: './homes-view.component.html',    providers: [ConfirmationService],
    standalone:true,
    imports:[SharedModule]
})
export class HomesViewComponent extends HomesBaseViewComponent implements OnInit {
    homeForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override homesService: HomesService
    ) {
        super(homesService);
    }

    ngOnInit() {
    let id = '';
    const idText = this.route.snapshot.paramMap.get('id')!;
    console.log("idText", idText);
    if (idText) {
      id = idText;
    }
    this.createForm(id);
    this.bindSteps();
  }
}


@Component({
    templateUrl: './homes-view.component.html',
    standalone:true,
    imports:[SharedModule]
})
export class HomesViewDialogComponent extends HomesBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override homesService: HomesService
    ) {
        super(homesService);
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



