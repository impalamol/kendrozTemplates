import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Product } from '../../../../core/model';
import { ProductsService } from '../products.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';
import { BaseService } from '../../../../sharedBase/baseService';
@Component({
  selector: 'app-products-import',
  templateUrl: './products-import.component.html',  standalone:true,
    imports:[SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class ProductsImportComponent extends ImportComponent<Product> {
  typeName = 'product';
  roleData:any;
  constructor(
    public router: Router,
    public productsService: ProductsService) {
    super(productsService);

    //<<columns-list>>

    this.currentRoute = 'products';
    }

}

