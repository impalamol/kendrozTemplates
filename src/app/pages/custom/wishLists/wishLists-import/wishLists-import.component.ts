import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { WishList } from '../../../../core/model';
import { WishListsService } from '../wishLists.service';
import { ImportComponent } from '../../../../sharedBase/baseImportComponent';
import { ConfirmationService } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from '../../../../shared/shared.module';
@Component({
  selector: 'app-wishLists-import',
  templateUrl: './wishLists-import.component.html',  standalone: true,
  imports: [SharedModule],
  providers: [DialogService, ConfirmationService]
})

export class WishListsImportComponent extends ImportComponent<WishList> {
  typeName = 'wishList';
  roleData: any;
  constructor(
    public router: Router,
    public wishListsService: WishListsService) {
    super(wishListsService);

    //<<columns-list>>

    this.currentRoute = 'wishLists';
  }

}

