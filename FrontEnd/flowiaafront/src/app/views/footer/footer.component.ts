
// src/app/views/footer/footer.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
    imports: [CommonModule, RouterModule],
  
  template: `<footer class="text-center p-3 bg-light"></footer>`,
  styles: [`
    footer { position: sticky; bottom: 0; width: 100%; }
  `]
})
export class FooterComponent {}
