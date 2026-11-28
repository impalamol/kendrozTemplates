import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-loader',
  templateUrl: './loader.component.html',
})
export class LoaderComponent implements OnChanges {

  @Input() type = 'fullpgLoader';
  @Input() show = false;

  progress = 0;
  private interval: ReturnType<typeof setInterval> | null = null;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['show']) {
      this.show ? this.startProgress() : this.resetProgress();
    }
  }

  startProgress(): void {
    this.progress = 0;
    this.interval = setInterval(() => {
      if (this.progress >= 100) {
        clearInterval(this.interval!);
      } else {
        this.progress++;
      }
    }, 20);
  }

  resetProgress(): void {
    if (this.interval) {
      clearInterval(this.interval);
    }
    this.progress = 0;
  }

}
