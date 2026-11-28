import { Pipe, PipeTransform } from '@angular/core';

/**
 * Turns an image address into a CSS `url("...")` value, e.g. for `[style.background-image]`.
 *
 * The quotes matter: stored product image names contain spaces and brackets
 * ("Flat Drip Pipe _20 mm Pepsi Joiner (2).png"), and an unquoted url() with a bracket in it is an
 * invalid declaration - the browser drops it and the element shows no picture.
 *
 *   [style.background-image]="imageSrc | cssUrl"
 */
@Pipe({
  name: 'cssUrl'
})
export class CssUrlPipe implements PipeTransform {

  transform(src: string | null | undefined): string {
    if (!src) return '';

    // Backslash and double quote would end the quoted string early; line breaks are not allowed inside it.
    const escaped = src
      .replaceAll(/[\\"]/g, String.raw`\$&`)
      .replaceAll(/[\r\n]/g, '');

    return `url("${escaped}")`;
  }
}
