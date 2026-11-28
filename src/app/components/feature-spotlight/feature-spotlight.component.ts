import { Component, Input } from '@angular/core';
import { DecimalPipe, NgTemplateOutlet } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { ShowImgPipe } from '../../shared/pipes/show-img.pipe';

@Component({
  selector: 'app-feature-spotlight',
  imports: [RouterModule, DecimalPipe, NgTemplateOutlet, ShowImgPipe, TranslateModule],
  templateUrl: './feature-spotlight.component.html',
})
export class FeatureSpotlightComponent {
  @Input() data: any;
}
