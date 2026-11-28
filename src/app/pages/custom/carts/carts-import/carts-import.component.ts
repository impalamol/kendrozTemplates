import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Cart } from '../../../../core/model';
import { CartsService } from '../carts.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';
@Component({
  selector: 'app-carts-import',
  templateUrl: './carts-import.component.html',  standalone:true,
    imports:[SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class CartsImportComponent extends ImportComponent<Cart> {
  typeName = 'cart';
  roleData:any;
  constructor(
    public router: Router,
    public cartsService: CartsService) {
    super(cartsService);

    //<<columns-list>>

    this.currentRoute = 'carts';
    }

}

