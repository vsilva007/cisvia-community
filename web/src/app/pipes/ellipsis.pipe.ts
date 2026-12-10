import {Pipe, PipeTransform} from '@angular/core';

@Pipe({
  standalone: false,
  name: 'ellipsis'
})
export class EllipsisPipe implements PipeTransform {

  transform(value: string, limit = 25, completeWords = false, ellipsis = '...') {
    if (!value) {
      return value;
    }
    if (value.length <= limit) {
      return value;
    }
    if (completeWords) {
      limit = value.lastIndexOf(' ', limit);
    }

    return value.substr(0, limit).concat(ellipsis);
  }

}
