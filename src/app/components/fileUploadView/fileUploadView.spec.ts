import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { FileUploadViewComponent } from './fileUploadView.component';
import { IFileUpload } from '../../shared/file-upload/file-upload.component';
import { environment } from '../../../environments/environment';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeFile(overrides: Partial<IFileUpload> = {}): IFileUpload {
  return {
    fileName: 'document.pdf',
    filePath: 'uploads/document.pdf',
    type: 'application/pdf',
    ...overrides,
  };
}

function makeImageFile(name = 'photo.jpg'): IFileUpload {
  return { fileName: name, filePath: `uploads/${name}`, type: 'image/jpeg' };
}

function toJson(files: IFileUpload[]): string {
  return JSON.stringify(files);
}

// ---------------------------------------------------------------------------
// Suite
// ---------------------------------------------------------------------------

describe('FileUploadViewComponent', () => {
  let fixture: ComponentFixture<FileUploadViewComponent>;
  let component: FileUploadViewComponent;
  let mockService: any;

  async function setup(fileJson?: string, showImage = false) {
    mockService = {
      fileDownload: vi.fn().mockReturnValue(of(new Blob(['data']))),
    };

    TestBed.configureTestingModule({
      imports: [FileUploadViewComponent],
    });
    // Stub template & imports to avoid TranslatePipe / PrimeNG DI scope issues
    TestBed.overrideComponent(FileUploadViewComponent, { set: { template: '', imports: [] } });
    await TestBed.compileComponents();

    fixture = TestBed.createComponent(FileUploadViewComponent);
    component = fixture.componentInstance;
    component.service = mockService;
    component.showImage = showImage;
    if (fileJson !== undefined) {
      component.fileJson = fileJson;
    }
    fixture.detectChanges(); // triggers ngOnInit
  }

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // ─── component creation ───────────────────────────────────────────────────

  describe('component creation', () => {
    it('should create', async () => {
      await setup();
      expect(component).toBeTruthy();
    });
  });

  // ─── default properties ───────────────────────────────────────────────────

  describe('default properties', () => {
    it('uploadedFiles defaults to empty array', async () => {
      await setup();
      expect(component.uploadedFiles).toEqual([]);
    });

    it('selectedFile defaults to null', async () => {
      await setup();
      expect(component.selectedFile).toBeNull();
    });

    it('isModalOpen defaults to false', async () => {
      await setup();
      expect(component.isModalOpen).toBe(false);
    });

    it('showImage defaults to false', async () => {
      await setup();
      expect(component.showImage).toBe(false);
    });

    it('apiBaseUrl matches environment', async () => {
      await setup();
      expect(component.apiBaseUrl).toBe(environment.apiBaseUrl);
    });
  });

  // ─── ngOnInit ─────────────────────────────────────────────────────────────

  describe('ngOnInit', () => {
    it('parses fileJson into uploadedFiles when length > 10', async () => {
      const files = [makeFile()];
      await setup(toJson(files));
      expect(component.uploadedFiles).toEqual(files);
    });

    it('parses multiple files from fileJson', async () => {
      const files = [makeFile(), makeImageFile('photo.png'), makeFile({ fileName: 'report.xlsx' })];
      await setup(toJson(files));
      expect(component.uploadedFiles).toHaveLength(3);
    });

    it('does NOT parse when fileJson is undefined', async () => {
      await setup(undefined);
      expect(component.uploadedFiles).toEqual([]);
    });

    it('does NOT parse when fileJson is empty string', async () => {
      await setup('');
      expect(component.uploadedFiles).toEqual([]);
    });

    it('does NOT parse when fileJson length is 10 or less', async () => {
      await setup('[]');       // length 2 — well under threshold
      expect(component.uploadedFiles).toEqual([]);
    });

    it('does NOT parse when fileJson length is exactly 10', async () => {
      await setup('1234567890'); // length === 10  (not > 10)
      expect(component.uploadedFiles).toEqual([]);
    });
  });

  // ─── isImage() ────────────────────────────────────────────────────────────

  describe('isImage()', () => {
    it.each([
      ['photo.jpg'],
      ['photo.jpeg'],
      ['photo.png'],
      ['photo.gif'],
      ['photo.bmp'],
      ['photo.webp'],
      ['photo.svg'],
      ['PHOTO.JPG'],
      ['PHOTO.PNG'],
    ])('returns true for %s', async (fileName) => {
      await setup();
      expect(component.isImage(makeFile({ fileName }))).toBe(true);
    });

    it.each([
      ['document.pdf'],
      ['spreadsheet.xlsx'],
      ['archive.zip'],
      ['video.mp4'],
      ['file.txt'],
    ])('returns false for %s', async (fileName) => {
      await setup();
      expect(component.isImage(makeFile({ fileName }))).toBe(false);
    });

    it('falls back to the file path when there is no file name', async () => {
      await setup();
      expect(component.isImage(makeFile({ fileName: '', filePath: 'uploads/photo.png' }))).toBe(true);
    });
  });

  // ─── getFileType() / getFileIcon() ────────────────────────────────────────

  describe('getFileType()', () => {
    it.each([
      ['photo.jpg', 'image'],
      ['clip.mp4', 'video'],
      ['clip.webm', 'video'],
      ['report.pdf', 'pdf'],
      ['sheet.xlsx', 'file'],
    ])('classifies %s as %s', async (fileName, type) => {
      await setup();
      expect(component.getFileType(makeFile({ fileName }))).toBe(type);
    });

    it('picks an icon per file type', async () => {
      await setup();
      expect(component.getFileIcon(makeFile({ fileName: 'clip.mp4' }))).toBe('ri-video-line');
      expect(component.getFileIcon(makeFile({ fileName: 'report.pdf' }))).toBe('ri-file-pdf-2-line');
      expect(component.getFileIcon(makeFile({ fileName: 'sheet.xlsx' }))).toBe('ri-file-line');
    });
  });

  // ─── getImgUrl() / getFileName() ──────────────────────────────────────────

  describe('getImgUrl()', () => {
    it('returns base URL + ImportFiles/ + filePath', async () => {
      await setup();
      const expected = `${environment.apiBaseUrl}ImportFiles/uploads/photo.jpg`;
      expect(component.getImgUrl(makeImageFile('photo.jpg'))).toBe(expected);
    });

    it('handles filePath with nested directories', async () => {
      await setup();
      const fp = 'a/b/c/file.png';
      expect(component.getImgUrl(makeFile({ filePath: fp }))).toBe(`${environment.apiBaseUrl}ImportFiles/${fp}`);
    });
  });

  describe('getFileName()', () => {
    it('uses the file name, else the last part of the path', async () => {
      await setup();
      expect(component.getFileName(makeFile({ fileName: 'report.pdf' }))).toBe('report.pdf');
      expect(component.getFileName(makeFile({ fileName: '', filePath: 'a/b/scan.png' }))).toBe('scan.png');
    });
  });

  // ─── lightbox ─────────────────────────────────────────────────────────────

  describe('lightbox', () => {
    const gallery = () => [makeImageFile('one.jpg'), makeFile(), makeFile({ fileName: 'clip.mp4', filePath: 'uploads/clip.mp4' }), makeImageFile('two.jpg')];

    it('only steps through images and videos', async () => {
      await setup(toJson(gallery()));
      expect(component.viewableFiles.map(f => f.fileName)).toEqual(['one.jpg', 'clip.mp4', 'two.jpg']);
    });

    it('opens on the chosen file', async () => {
      await setup(toJson(gallery()));
      component.openViewer(component.uploadedFiles[2]);
      expect(component.isModalOpen).toBe(true);
      expect(component.selectedFile?.fileName).toBe('clip.mp4');
    });

    it('does not open for a file it cannot show', async () => {
      await setup(toJson(gallery()));
      component.openViewer(component.uploadedFiles[1]);
      expect(component.isModalOpen).toBe(false);
    });

    it('moves between files, stopping at either end', async () => {
      await setup(toJson(gallery()));
      component.openViewer(component.uploadedFiles[0]);
      expect(component.hasPrev).toBe(false);

      component.prev();
      expect(component.selectedFile?.fileName).toBe('one.jpg');

      component.next();
      component.next();
      expect(component.selectedFile?.fileName).toBe('two.jpg');
      expect(component.hasNext).toBe(false);

      component.next();
      expect(component.selectedFile?.fileName).toBe('two.jpg');
    });

    it('zooms between 0.5x and 4x and resets when moving on', async () => {
      await setup(toJson(gallery()));
      component.openViewer(component.uploadedFiles[0]);

      for (let i = 0; i < 20; i++) component.zoomIn();
      expect(component.zoomLevel).toBe(4);
      expect(component.imgTransform).toBe('scale(4) translate(0px, 0px)');

      for (let i = 0; i < 20; i++) component.zoomOut();
      expect(component.zoomLevel).toBe(0.5);

      component.next();
      expect(component.zoomLevel).toBe(1);
    });

    it('closes and resets the zoom', async () => {
      await setup(toJson(gallery()));
      component.openViewer(component.uploadedFiles[0]);
      component.zoomIn();
      component.closeModal();
      expect(component.isModalOpen).toBe(false);
      expect(component.zoomLevel).toBe(1);
    });

    it('is safe to close when already closed', async () => {
      await setup();
      expect(() => component.closeModal()).not.toThrow();
    });

    it('handles the keyboard only while open', async () => {
      await setup(toJson(gallery()));
      component.onKeyDown(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
      expect(component.selectedIndex).toBe(0);

      component.openViewer(component.uploadedFiles[0]);
      component.onKeyDown(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
      expect(component.selectedIndex).toBe(1);
      component.onKeyDown(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
      expect(component.selectedIndex).toBe(0);
      component.onKeyDown(new KeyboardEvent('keydown', { key: '+' }));
      expect(component.zoomLevel).toBe(1.25);
      component.onKeyDown(new KeyboardEvent('keydown', { key: '-' }));
      expect(component.zoomLevel).toBe(1);
      component.onKeyDown(new KeyboardEvent('keydown', { key: 'Escape' }));
      expect(component.isModalOpen).toBe(false);
    });
  });

  // ─── downloadFile() ───────────────────────────────────────────────────────

  describe('downloadFile()', () => {
    it('calls service.fileDownload with the given file', async () => {
      await setup();
      const file = makeFile({ fileName: 'report.pdf', filePath: 'uploads/report.pdf' });
      component.downloadFile(file);
      expect(mockService.fileDownload).toHaveBeenCalledWith(file);
    });

    it('creates a temporary link and triggers click', async () => {
      await setup();
      const mockLink = {
        href: '',
        download: '',
        click: vi.fn(),
      };
      const createElementSpy = vi.spyOn(document, 'createElement').mockReturnValue(mockLink as any);
      const createObjectURLSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:fake-url');
      const revokeObjectURLSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});

      const file = makeFile({ fileName: 'image.png', filePath: 'uploads/image.png' });
      component.downloadFile(file);

      expect(createElementSpy).toHaveBeenCalledWith('a');
      expect(createObjectURLSpy).toHaveBeenCalled();
      expect(mockLink.download).toBe('image.png');
      expect(mockLink.click).toHaveBeenCalledOnce();
      expect(revokeObjectURLSpy).toHaveBeenCalledWith('blob:fake-url');
    });

    it('sets the correct download filename on the anchor', async () => {
      await setup();
      const mockLink = { href: '', download: '', click: vi.fn() };
      vi.spyOn(document, 'createElement').mockReturnValue(mockLink as any);
      vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:url');
      vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});

      const file = makeFile({ fileName: 'my-report.xlsx' });
      component.downloadFile(file);
      expect(mockLink.download).toBe('my-report.xlsx');
    });

    it('revokes the object URL after the click', async () => {
      await setup();
      let capturedHref = '';
      const mockLink = {
        set href(v: string) { capturedHref = v; },
        get href() { return capturedHref; },
        download: '',
        click: vi.fn(),
      };
      vi.spyOn(document, 'createElement').mockReturnValue(mockLink as any);
      vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:revoke-me');
      const revokeSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});

      component.downloadFile(makeFile());
      expect(revokeSpy).toHaveBeenCalledWith('blob:revoke-me');
    });
  });
});
