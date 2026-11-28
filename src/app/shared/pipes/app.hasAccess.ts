import { Pipe, PipeTransform } from '@angular/core';
import { HelperService } from '../helperService';
@Pipe({
  name: 'hasAccess'
})

export class HasAccessPipe implements PipeTransform {
constructor( public helperService: HelperService,){

}
  transform(page:string,type: any): any {
    let value=this.helperService.roleDataList
    const found = value.some((item: { name: string; action: any[]; }) =>
      item.name.toLowerCase() === page.toLowerCase() && item.action.some(act => act.value.toLowerCase() == type.toLowerCase())
  );
    return found;
  }
}
