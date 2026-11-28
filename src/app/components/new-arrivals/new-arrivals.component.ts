import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { ProductsCardComponent } from '../products-card/products-card.component';

@Component({
  selector: 'app-new-arrivals',
  imports: [RouterLink, ProductsCardComponent, TranslateModule],
  templateUrl: './new-arrivals.component.html',
})
export class NewArrivalsComponent {
  @Input() title = 'home.newArrivals.title';
  @Input() products: any[] = [];
  @Input() viewAllLink: string | any[] = '/product';
  @Input() variant: number = 0;
}
