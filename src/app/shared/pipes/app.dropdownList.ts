import { Pipe, PipeTransform } from '@angular/core';
@Pipe({
  name: 'dropdownlist'
})

export class DropdownListPipe implements PipeTransform {

  transform(value: any[], filterBy: string): any {

if(value.length){
  let data = value.map(item => item[filterBy]);
  data=data.filter(item => item != null|| item!=undefined);
  return data;
//   return value.map(item => ({
//     name: item[filterBy]?.trim() || 'Unknown',
//     value: item[filterBy]?.trim() || 'Unknown'
}
return [];

}

}
