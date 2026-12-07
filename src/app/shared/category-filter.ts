import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-category-filter',
  standalone: true,
  template: `
    <div class="category-filters" aria-label="Filter menu by category">
      @for (category of categories; track category) {
        <button type="button" [class.selected]="selected === category" (click)="choose(category)">{{ category }}</button>
      }
    </div>
  `,
  styles: [`
    .category-filters{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin:24px 0 34px}
    button{border:1px solid #c9a36a;background:transparent;color:inherit;padding:10px 20px;cursor:pointer;border-radius:2px}
    button.selected,button:hover{background:#c9a36a;color:#111}
  `]
})
export class CategoryFilter {
  @Input() categories: string[] = ['All'];
  @Input() selected = 'All';
  @Output() categoryChange = new EventEmitter<string>();
  choose(category: string): void { this.selected = category; this.categoryChange.emit(category); }
}
