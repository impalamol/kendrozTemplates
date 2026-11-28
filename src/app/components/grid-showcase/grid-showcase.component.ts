import { Component, Input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { ShowImgPipe } from '../../shared/pipes/show-img.pipe';

/**
 * Home page "showcase": one feature tile plus a few product tiles (home.gridShowcase).
 * `.showcase` is the base, `.showcase1`…`.showcase6` re-arrange the grid
 * (1 feature + 2×2 · 2 bento · 3 banner + strip · 4 cards + feature · 5 mosaic · 6 scroll rail).
 */
@Component({
  selector: 'app-grid-showcase',
  imports: [RouterLink, DecimalPipe, ShowImgPipe, TranslateModule],
  templateUrl: './grid-showcase.component.html',
})
export class GridShowcaseComponent {
  @Input({ required: true }) data: any;
  @Input() variant: 1 | 2 | 3 | 4 | 5 | 6 = 1;
}
