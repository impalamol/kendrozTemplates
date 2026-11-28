import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { ShowImgPipe } from '../../shared/pipes/show-img.pipe';

@Component({
  selector: 'app-promo-banner',
  imports: [RouterLink, DecimalPipe, ShowImgPipe, TranslateModule],
  templateUrl: './promo-banner.component.html',
})
export class PromoBannerComponent {
  @Input() cards: any[] = [];
  @Input() variant: 1 | 2 | 3 | 4 | 5 | 6 = 1;
}
