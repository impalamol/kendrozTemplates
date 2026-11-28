import { Component, Input } from '@angular/core';
import { SkeletonModule } from 'primeng/skeleton';
import { TableModule } from 'primeng/table';

@Component({
  selector: 'app-skeleton',
  templateUrl: './skeleton.component.html',
  imports: [SkeletonModule, TableModule]
})
export class SkeletonComponent {
  @Input() cols: any[] | undefined;
}
