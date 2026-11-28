import { signalStore, withHooks } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { TestimonialsService } from './testimonials.service';
import { withPageList } from '../../../shared/withPageList';
import { withPageHome } from '../../../shared/withPageHome';
import { withPageItem } from '../../../shared/withPageItem';

export const TestimonialStore = signalStore(
  { providedIn: 'root' },
  withDevtools('Testimonial'),
  // withLoading(),
  withPageList(TestimonialsService),
  withPageItem(TestimonialsService),
  withPageHome(TestimonialsService)
  // withHooks({
  //   onInit(store) {
  //     store.load(1);
  //   },
  // }),
);
