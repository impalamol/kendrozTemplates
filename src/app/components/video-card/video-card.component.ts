import { Component, Input } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { OurVideo } from '../../core/model';
import { Carousel } from 'primeng/carousel';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-video-card',
  imports: [Carousel, TranslateModule],
  templateUrl: './video-card.component.html',
})
export class VideoCardComponent {

  @Input() videos: OurVideo[] = [];

  playingIndex: number | null = null;

  constructor(private sanitizer: DomSanitizer) { }

  playVideo(index: number): void {
    this.playingIndex = index;
  }

  /** A product's video is either a YouTube link (admin pastes the page URL) or a self-hosted file (mp4, ...). */
  isYouTube(url?: string): boolean {
    return !!url && /(?:youtube\.com|youtu\.be)/i.test(url);
  }

  private youTubeId(url: string): string {
    const watch = url.match(/[?&]v=([^&]+)/);
    if (watch) return watch[1];
    const short = url.match(/youtu\.be\/([^?&]+)/);
    return short ? short[1] : '';
  }

  getYouTubeEmbed(url?: string): SafeResourceUrl {
    const id = url ? this.youTubeId(url) : '';
    return this.sanitizer.bypassSecurityTrustResourceUrl(`https://www.youtube.com/embed/${id}?autoplay=1`);
  }

  /** YouTube's own thumbnail API; a self-hosted file has no equivalent, so the template falls back to an icon. */
  getVideoThumbnail(videoLink?: string): string | null {
    if (!videoLink || !this.isYouTube(videoLink)) return null;
    const videoId = this.youTubeId(videoLink);
    return videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : null;
  }

}
