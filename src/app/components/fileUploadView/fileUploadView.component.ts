import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  HostListener,
  Input,
  OnInit,
  inject,
  PLATFORM_ID,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { IFileUpload } from '../../shared/file-upload/file-upload.component';
import { DialogModule } from 'primeng/dialog';
import { TranslateModule } from '@ngx-translate/core';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-file-upload-view',
  templateUrl: './fileUploadView.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DialogModule, TranslateModule],
})
export class FileUploadViewComponent implements OnInit {
  @Input() fileJson: string | undefined;
  @Input() service: any;
  @Input() showImage = false;

  readonly apiBaseUrl = environment.apiBaseUrl;
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  uploadedFiles: IFileUpload[] = [];

  isModalOpen = false;
  selectedIndex = 0;
  zoomLevel = 1;
  translateX = 0;
  translateY = 0;

  constructor(private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    if (this.fileJson && this.fileJson.length > 10) {
      this.uploadedFiles = JSON.parse(this.fileJson);
    }
  }

  // ─── Type helpers ──────────────────────────────────────────────────────────

  isImage(file: IFileUpload): boolean {
    return /\.(jpg|jpeg|png|gif|bmp|webp|svg)$/i.test(file.fileName || file.filePath || '');
  }

  isVideo(file: IFileUpload): boolean {
    return /\.(mp4|avi|mov|mkv|webm|flv|wmv|m4v|ogv|3gp)$/i.test(
      file.fileName || file.filePath || ''
    );
  }

  isPdf(file: IFileUpload): boolean {
    return (file.fileName || file.filePath || '').toLowerCase().endsWith('.pdf');
  }

  getFileType(file: IFileUpload): 'image' | 'video' | 'pdf' | 'file' {
    if (this.isImage(file)) return 'image';
    if (this.isVideo(file)) return 'video';
    if (this.isPdf(file)) return 'pdf';
    return 'file';
  }

  getFileIcon(file: IFileUpload): string {
    switch (this.getFileType(file)) {
      case 'video':
        return 'ri-video-line';
      case 'pdf':
        return 'ri-file-pdf-2-line';
      default:
        return 'ri-file-line';
    }
  }

  getImgUrl(file: IFileUpload): string {
    return `${this.apiBaseUrl}ImportFiles/${file.filePath}`;
  }

  getFileName(file: IFileUpload): string {
    return file.fileName || file.filePath?.split('/').pop() || 'File';
  }

  // ─── Lightbox state ────────────────────────────────────────────────────────

  get viewableFiles(): IFileUpload[] {
    return this.uploadedFiles.filter((f) => this.isImage(f) || this.isVideo(f));
  }

  get selectedFile(): IFileUpload | null {
    return this.viewableFiles[this.selectedIndex] ?? null;
  }

  get hasPrev(): boolean {
    return this.selectedIndex > 0;
  }

  get hasNext(): boolean {
    return this.selectedIndex < this.viewableFiles.length - 1;
  }

  get imgTransform(): string {
    return `scale(${this.zoomLevel}) translate(${this.translateX}px, ${this.translateY}px)`;
  }

  // ─── Lightbox actions ──────────────────────────────────────────────────────

  openViewer(file: IFileUpload): void {
    const idx = this.viewableFiles.indexOf(file);
    if (idx === -1) return;
    this.selectedIndex = idx;
    this.resetZoom();
    this.isModalOpen = true;
    this.cdr.markForCheck();
  }

  closeModal(): void {
    this.isModalOpen = false;
    this.resetZoom();
    this.cdr.markForCheck();
  }

  prev(): void {
    if (this.hasPrev) {
      this.selectedIndex--;
      this.resetZoom();
      this.cdr.markForCheck();
    }
  }

  next(): void {
    if (this.hasNext) {
      this.selectedIndex++;
      this.resetZoom();
      this.cdr.markForCheck();
    }
  }

  zoomIn(): void {
    this.zoomLevel = Math.min(this.zoomLevel + 0.25, 4);
    this.cdr.markForCheck();
  }

  zoomOut(): void {
    this.zoomLevel = Math.max(this.zoomLevel - 0.25, 0.5);
    if (this.zoomLevel === 1) this.resetZoom();
    this.cdr.markForCheck();
  }

  resetZoom(): void {
    this.zoomLevel = 1;
    this.translateX = 0;
    this.translateY = 0;
  }

  // ─── Keyboard shortcuts ────────────────────────────────────────────────────

  @HostListener('window:keydown', ['$event'])
  onKeyDown(e: KeyboardEvent): void {
    if (!this.isModalOpen) return;
    switch (e.key) {
      case 'ArrowLeft':
        this.prev();
        break;
      case 'ArrowRight':
        this.next();
        break;
      case 'Escape':
        this.closeModal();
        break;
      case '+':
        this.zoomIn();
        break;
      case '-':
        this.zoomOut();
        break;
    }
  }

  // ─── File actions ──────────────────────────────────────────────────────────

  downloadFile(file: IFileUpload): void {
    this.service.fileDownload(file).subscribe((fileData: any) => {
      if (!this.isBrowser) return;
      const blob = fileData instanceof Blob ? fileData : new Blob([fileData as BlobPart]);
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = this.getFileName(file);
      link.click();
      URL.revokeObjectURL(link.href);
    });
  }

  openPdf(file: IFileUpload): void {
    if (this.isBrowser) {
      window.open(this.getImgUrl(file), '_blank');
    }
  }
}
