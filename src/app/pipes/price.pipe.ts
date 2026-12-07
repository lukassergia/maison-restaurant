import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'gelPrice', standalone: true })
export class GelPricePipe implements PipeTransform {
  transform(value: number): string {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'GEL', maximumFractionDigits: 0 }).format(value);
  }
}
