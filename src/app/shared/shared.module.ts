/**
 * SharedModule — Collects components, pipes, directives and PrimeNG modules
 * used across multiple feature modules.
 *
 * HOW TO USE:
 * Import this module in any standalone component or lazy-loaded module
 * that needs access to these shared utilities.
 *
 * Example:
 *   @Component({
 *     imports: [SharedModule],
 *     ...
 *   })
 */
import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive } from '@angular/router';

// --- Shared Components ---
import { ValidatorComponent } from './validator/validator.component';
import { FileUploadComponent } from './file-upload/file-upload.component';
import { SvgComponent } from '../components/svg/svg.component';
import { FileUploadViewComponent } from '../components/fileUploadView/fileUploadView.component';
import { NavbarComponent } from '../components/navbar/navbar.component';
import { SkeletonComponent } from '../components/skeleton/skeleton.component';
import { AuthSystemComponent } from '../components/auth-system/auth-system.component';
import { LoaderComponent } from '../components/loader/loader.component';
import { UtilitiesComponent } from '../components/utilities/utilities.component';
import { OtherProductsCardComponent } from '../components/other-products-card/other-products-card.component';
import { ProductsCardComponent } from '../components/products-card/products-card.component';
import { BlogsCardsComponent } from '../components/blogs-cards/blogs-cards.component';

// --- Shared Pipes ---
import { HtmlContent } from './pipes/app.htmlcontent';
import { SafePipe } from './pipes/app.safe.pipe';
import { GridColumnShowPipe } from './pipes/app.gridcolumn.show';
import { SplitImgPipe } from './pipes/app.splitimg';
import { HasAccessPipe } from './pipes/app.hasAccess';
import { HideColumnPipe } from './pipes/app.hideColumn';
import { DropdownListPipe } from './pipes/app.dropdownList';
import { ShowImgPipe } from './pipes/show-img.pipe';
import { SearchPipe } from './pipes/app.search';
import { OrderByPipe } from './pipes/app.orderby';
import { ShowMultiImgPipe } from './pipes/show-imgMulti.pipe';
import { InitialBgPipe } from './pipes/initial-bg.pipe';
import { CssUrlPipe } from './pipes/css-url.pipe';

// --- Shared Directives ---
import { ScrollIntoViewDirective } from './Directive/scroll-into-view.directive';

// --- PrimeNG Modules ---
import { CheckboxModule } from 'primeng/checkbox';
import { DialogModule } from 'primeng/dialog';
import { StepsModule } from 'primeng/steps';
import { CarouselModule } from 'primeng/carousel';
import { ButtonModule } from 'primeng/button';
import { MenuModule } from 'primeng/menu';
import { TableModule } from 'primeng/table';
import { SkeletonModule } from 'primeng/skeleton';
import { TooltipModule } from 'primeng/tooltip';
import { ToastModule } from 'primeng/toast';
import { SplitButtonModule } from 'primeng/splitbutton';
import { StepperModule } from 'primeng/stepper';
import { MultiSelectModule } from 'primeng/multiselect';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { PaginatorModule } from 'primeng/paginator';
import { DataViewModule } from 'primeng/dataview';
import { SliderModule } from 'primeng/slider';
import { RadioButtonModule } from 'primeng/radiobutton';
import { EditorModule } from 'primeng/editor';

// --- 3rd-Party Modules ---
import { TranslateModule } from '@ngx-translate/core';
import { NgxPaginationModule } from 'ngx-pagination';
import { Toast } from 'primeng/toast';
import { UtcDatePipe } from './pipes/app.utcDate';
import { UtcDateTimePipe } from './pipes/app.utcDateTime';

/**
 * All items listed in `shared` are both imported AND exported,
 * so any module importing SharedModule gets access to everything.
 */
const shared = [
  // Angular
  CommonModule,
  FormsModule,
  RouterLink,
  RouterLinkActive,

  // Components
  ValidatorComponent,
  SvgComponent,
  FileUploadComponent,
  FileUploadViewComponent,
  NavbarComponent,
  SkeletonComponent,
  AuthSystemComponent,
  LoaderComponent,
  UtilitiesComponent,
  OtherProductsCardComponent,
  ProductsCardComponent,
  BlogsCardsComponent,

  // Pipes
  HtmlContent,
  SafePipe,
  GridColumnShowPipe,
  SplitImgPipe,
  HasAccessPipe,
  HideColumnPipe,
  DropdownListPipe,
  ShowImgPipe,
  SearchPipe,
  OrderByPipe,
  ShowMultiImgPipe,
  InitialBgPipe,
  CssUrlPipe,

  // Directives
  ScrollIntoViewDirective,

  // PrimeNG
  CheckboxModule,
  DialogModule,
  StepsModule,
  CarouselModule,
  ButtonModule,
  MenuModule,
  TableModule,
  SkeletonModule,
  TooltipModule,
  ToastModule,
  Toast,
  SplitButtonModule,
  StepperModule,
  MultiSelectModule,
  SelectModule,
  DatePickerModule,
  PaginatorModule,
  DataViewModule,
  SliderModule,
  RadioButtonModule,
  EditorModule,
  UtcDatePipe,
    UtcDateTimePipe,

  // 3rd-party
  TranslateModule,
  NgxPaginationModule,
];

@NgModule({
  declarations: [],
  imports: shared,
  exports: shared,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SharedModule {}
