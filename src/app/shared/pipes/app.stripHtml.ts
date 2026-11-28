import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'stripHtml' })
export class StripHtmlPipe implements PipeTransform {
    transform(value: string): string {
        if (!value) return '';
        // Use regex to strip HTML tags — works on both server and browser
        return value.replace(/<[^>]*>/g, '');
    }
}