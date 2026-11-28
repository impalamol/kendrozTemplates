import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { CardGridComponent } from '../card-grid/card-grid.component';

/** Home page "Collections" section - the Collection entity (distinct from Category, shown by HomeCollectionComponent). */
@Component({
  selector: 'app-home-collections',
  imports: [RouterLink, TranslateModule, CardGridComponent],
  templateUrl: './home-collections.component.html',
})
export class HomeCollectionsComponent {
  @Input() title = 'home.collections.title';
  @Input() items: any[] = [];
  @Input() variant: 1 | 2 | 3 | 4 | 5 | 6 = 1;
  @Input() viewAllLink: string | any[] = '/collections';
}
