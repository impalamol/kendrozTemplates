import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { CardGridComponent } from '../card-grid/card-grid.component';

/** Home page "Brands" section: a plain grid of brand logo cards, below Category. */
@Component({
  selector: 'app-home-brands',
  imports: [RouterLink, TranslateModule, CardGridComponent],
  templateUrl: './home-brands.component.html',
})
export class HomeBrandsComponent {
  @Input() title = 'home.brands.title';
  @Input() items: any[] = [];
  @Input() variant: 1 | 2 | 3 | 4 | 5 | 6 = 1;
  @Input() viewAllLink: string | any[] = '/brands';
}
