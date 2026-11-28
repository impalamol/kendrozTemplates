import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SlicePipe } from '@angular/common';
import { ShowImgPipe } from '../../shared/pipes/show-img.pipe';

export interface CardGridItem {
  image?: string | null;
  name?: string | null;
  link: string | any[];
}

/**
 * A responsive grid of logo/icon tile cards (6 look variants), 6 per row on wide screens down to
 * 2 on phones. The single shared design behind every "Shop by X" showcase in the app - the home
 * page's Brands/Collections/Categories widgets and their dedicated /brands, /collections and
 * /categories pages all render through this one component instead of each keeping its own copy.
 */
@Component({
  selector: 'app-card-grid',
  imports: [RouterLink, SlicePipe, ShowImgPipe],
  templateUrl: './card-grid.component.html',
})
export class CardGridComponent {
  @Input() items: CardGridItem[] = [];
  @Input() variant: 1 | 2 | 3 | 4 | 5 | 6 = 1;
}
