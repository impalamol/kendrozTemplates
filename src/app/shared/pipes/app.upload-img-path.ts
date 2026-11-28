import { Pipe, PipeTransform } from '@angular/core';
import { IFileUpload } from '../file-upload/file-upload.component';
import { environment } from '../../../environments/environment';
@Pipe({
  name: 'uploadImgPath'
})

export class UploadImgPathPipe implements PipeTransform {
  constructor() {
  }
  transform(value: string, index: number = 0): string {
    const notFoundImgPath = '';
    try{
      if (value) {
        const files = JSON.parse(value);
        return this.getImgUrl(files[index]);
      }
    }
    catch {

    }

    return notFoundImgPath;
  }

  getImgUrl(file: IFileUpload) {
    return environment.apiBaseUrl + 'ImportFiles/' + file.filePath;
  }
}
