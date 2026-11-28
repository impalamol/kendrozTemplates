import { Pipe, PipeTransform } from '@angular/core';
import { environment } from '../../../environments/environment';
import { isVideoUrl } from './media-type';

@Pipe({
  name: 'showImg'
})
export class ShowImgPipe implements PipeTransform {

  apiBaseUrl = '';

  constructor() {

    this.apiBaseUrl = environment.apiBaseUrl;
    // this.apiBaseUrl = 'https://api-examinds.wazl.in/';
  }

  // The index-th picture of the value. Videos in the list are skipped: this pipe feeds <img> tags
  // (cards, cart, wishlist, orders), which cannot show them.
  transform(value: any, index: number = 0): any {
    const notFoundImgPath = '';
    if (!value) return notFoundImgPath;

    try {
      const files = JSON.parse(value);
      if (Array.isArray(files) && files.some((f: any) => f?.filePath)) {
        const pictures = files.filter((f: any) => f?.filePath && !isVideoUrl(f.filePath));
        return pictures[index] ? this.getImgUrl(pictures[index]) : notFoundImgPath;
      }
    }
    catch {
      // Not a file-upload JSON blob — fall through to plain URL handling below.
    }

    // Plain comma-separated list of already-resolved URLs (e.g. Product.image)
    const urls = String(value).split(',').map(v => v.trim()).filter(v => v && !isVideoUrl(v));
    return urls[index] || notFoundImgPath;
  }

  getImgUrl(file: any) {
    const startIndex = file.filePath.indexOf("ImportFiles/");
    // return this.apiBaseUrl +  result;
    return this.apiBaseUrl + 'ImportFiles/' + file.filePath;
  }

}
