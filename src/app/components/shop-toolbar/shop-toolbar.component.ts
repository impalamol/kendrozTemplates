import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

export type GridCols = 2 | 3 | 4;
export type ViewMode = 'grid' | 'list';

/** Header bar above a product list: Filters button (phones), "N products found", search, sort and view (2/3/4 per row, or list). */
@Component({
  selector: 'app-shop-toolbar',
  imports: [FormsModule, TranslateModule],
  templateUrl: './shop-toolbar.component.html',
})
export class ShopToolbarComponent {
  @Input() variant: 1 | 2 | 3 | 4 | 5 | 6 = 1;
  @Input() count = 0;
  @Input() query = '';
  @Input() sortOption = 'default';
  @Input() gridCols: GridCols = 3;
  @Input() gridColOptions: GridCols[] = [2, 3, 4];
  @Input() viewMode: ViewMode = 'grid';
  @Input() filterOpen = false;
  /** Number of active filters, shown on the Filters button. */
  @Input() activeFilterCount = 0;

  @Output() queryChange = new EventEmitter<string>();
  @Output() sortOptionChange = new EventEmitter<any>();
  @Output() gridColsChange = new EventEmitter<GridCols>();
  @Output() viewModeChange = new EventEmitter<ViewMode>();
  @Output() filterToggle = new EventEmitter<void>();

  readonly sortOptions = [
    { value: 'default', label: 'products.sortFeatured' },
    { value: 'priceLowHigh', label: 'products.sortPriceLowHigh' },
    { value: 'priceHighLow', label: 'products.sortPriceHighLow' },
    { value: 'nameAsc', label: 'products.sortNameAsc' },
  ];
  readonly gridBars = [0, 1, 2, 3]; // the little column icons on the switch

  /** A per-row button shows the grid with that many columns. */
  showGrid(cols: GridCols): void {
    if (this.viewMode !== 'grid') this.viewModeChange.emit('grid');
    this.gridColsChange.emit(cols);
  }
}
