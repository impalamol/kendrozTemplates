import { Pipe, PipeTransform } from '@angular/core';
import { HelperService } from '../helperService';
@Pipe({
  name: 'showColumn',
  pure:false
})

export class HideColumnPipe implements PipeTransform {
constructor( public helperService: HelperService,){

}
  transform(columns:any,roleData:any,columnName: any): any {
    let found = roleData.hideColumn.some((act: { value: string; }) => act.value.toLowerCase() == columnName.toLowerCase());
if(!found && columns && columns.length){
   found =  columns.some((item:any) => item.field.toLowerCase() == columnName.toLowerCase() && item.show);
return found;
}
    return !found;
  }
}
