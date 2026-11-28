import { Component, OnInit,inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { OurClient } from '../../../../core/model';
import { ActivatedRoute, Router } from '@angular/router';
import { OurClientsService } from '../ourClients.service';
import { BaseViewComponent } from '../../../../sharedBase/baseViewComponent';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { OurClientStore } from '../ourClients.store';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';

export class OurClientsBaseViewComponent extends BaseViewComponent<OurClient> {
    override navigatePath = 'ourClients';
    
 override stepsData = [ 'ourClients.form_detail.fields.Step1'];
    readonly store = inject(OurClientStore);
    constructor(
        public ourClientsService: OurClientsService
    ) {
        super(ourClientsService);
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
    selector: 'app-ourClients-view',
    templateUrl: './ourClients-view.component.html',    providers: [ConfirmationService],
    standalone:true,
    imports:[SharedModule]
})
export class OurClientsViewComponent extends OurClientsBaseViewComponent implements OnInit {
    ourClientForm: FormGroup | undefined;

    constructor(private route: ActivatedRoute,
        public override ourClientsService: OurClientsService
    ) {
        super(ourClientsService);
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
    templateUrl: './ourClients-view.component.html',
    standalone:true,
    imports:[SharedModule]
})
export class OurClientsViewDialogComponent extends OurClientsBaseViewComponent implements OnInit {

    constructor(private ref: DynamicDialogRef, private config: DynamicDialogConfig,
        public override ourClientsService: OurClientsService
    ) {
        super(ourClientsService);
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



