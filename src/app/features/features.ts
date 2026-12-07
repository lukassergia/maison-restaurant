import { Component, inject } from '@angular/core';
import { MenuService } from '../services/menu.service';

@Component({
  imports: [],
  selector: 'app-features',
  styleUrl: './features.css',
  templateUrl: './features.html',
})
export class Features {
  readonly menuService = inject(MenuService);
}
