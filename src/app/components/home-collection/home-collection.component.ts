import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { CardGridComponent } from '../card-grid/card-grid.component';

@Component({
  selector: 'app-home-collection',
  imports: [RouterLink, TranslateModule, CardGridComponent],
  templateUrl: './home-collection.component.html',
})
export class HomeCollectionComponent {
  @Input() title = 'home.collection.title';
  @Input() items: any[] = [];
  @Input() variant: 1 | 2 | 3 | 4 | 5 | 6 = 1;
  @Input() viewAllLink: string | any[] = '/categories';
}
