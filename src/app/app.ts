import { Component, inject } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { Title, Meta } from '@angular/platform-browser';
import { Navbar } from './navbar/navbar';
import { Footer } from './footer/footer';

@Component({
  selector: 'app-root', standalone: true,
  imports: [RouterOutlet, Navbar, Footer],
  templateUrl: './app.html', styleUrl: './app.css'
})
export class App {
  private readonly router = inject(Router);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  constructor() {
    this.router.events.pipe(filter(event => event instanceof NavigationEnd)).subscribe(() => {
      let route = this.router.routerState.root;
      while (route.firstChild) route = route.firstChild;
      const pageTitle = route.snapshot.title || 'Maison | Fine Dining';
      const description = route.snapshot.data['description'] || 'Maison restaurant in Tbilisi.';
      this.title.setTitle(pageTitle);
      this.meta.updateTag({ name: 'description', content: description });
      this.meta.updateTag({ name: 'robots', content: 'index,follow' });
    });
  }
}
