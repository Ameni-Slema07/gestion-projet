import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { FooterComponent } from '../../views/footer/footer.component';

@Component({
  selector: 'app-logout',
  standalone: true,
  imports: [CommonModule, MatButtonModule, FooterComponent,MatIconModule],
  templateUrl: './logout.component.html',
  styleUrls: ['./logout.component.css']
})
export class LogoutComponent {
  constructor(private router: Router) {}

  confirmLogout() {
    // Ici tu peux nettoyer le token ou session
    localStorage.clear(); // Exemple simple
    this.router.navigate(['/login']); // Redirection vers page login
  }

  cancelLogout() {
    this.router.navigate(['/messages']); // Retour vers dashboard
  }
}
