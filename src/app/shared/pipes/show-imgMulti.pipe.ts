import { Pipe, PipeTransform } from '@angular/core';
import { environment } from '../../../environments/environment';

@Pipe({
  name: 'showMultiImg'
})
export class ShowMultiImgPipe implements PipeTransform {

  apiBaseUrl = environment.apiBaseUrl;

  transform(value: any): string[] {

    const notFoundImgPath = ['images/no-image.jpg'];

    if (!value) return notFoundImgPath;

    try {
      const files = JSON.parse(value);

      if (Array.isArray(files) && files.length > 0 && files[0]?.filePath) {
        return files.map((file: any) => {
          const fixedPath = file.filePath.replace(/\\/g, '/');
          return this.apiBaseUrl + 'ImportFiles/' + fixedPath;
        });
      }

    } catch (err) {
      // Not a file-upload JSON blob — fall through to plain URL handling below.
    }

    // Plain comma-separated list of already-resolved URLs (e.g. Product.image)
    const urls = String(value).split(',').map(v => v.trim()).filter(Boolean);
    return urls.length ? urls : notFoundImgPath;
  }
}
