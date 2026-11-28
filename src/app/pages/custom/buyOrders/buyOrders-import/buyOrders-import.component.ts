import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { BuyOrder } from '../../../../core/model';
import { BuyOrdersService } from '../buyOrders.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';
@Component({
  selector: 'app-buyOrders-import',
  templateUrl: './buyOrders-import.component.html',  standalone:true,
    imports:[SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class BuyOrdersImportComponent extends ImportComponent<BuyOrder> {
  typeName = 'buyOrder';
  roleData:any;
  constructor(
    public router: Router,
    public buyOrdersService: BuyOrdersService) {
    super(buyOrdersService);

    //<<columns-list>>

    this.currentRoute = 'buyOrders';
    }

}

