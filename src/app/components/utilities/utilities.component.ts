import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-utilities',
  templateUrl: './utilities.component.html',
  imports: []
})
export class UtilitiesComponent {
  @Input() isRupeeVisible = false;
}
