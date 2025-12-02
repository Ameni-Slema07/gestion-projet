import { Component, EventEmitter, Output, Input } from '@angular/core';
import { CommonModule } from '@angular/common'; // <-- important
import { MatIconModule } from '@angular/material/icon';


@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule,MatIconModule],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent {
   @Output() menuToggle = new EventEmitter<void>();
  @Input() isSidebarOpen!: boolean;
  @Input() memberName: string = ''; 
  toggleMenu() {
    this.menuToggle.emit();
  }
 @Input() isOpen: boolean = true;
  @Input() title: string = ''; // pour recevoir un titre

  isProfileMenuOpen: boolean = false;

  openModal: boolean = false;

  openAttentionModal() {
    this.openModal = true;
  }

  closeAttentionModal() {
    this.openModal = false;
  }
  toggleProfileMenu() {
    this.isProfileMenuOpen = !this.isProfileMenuOpen;
  }

  goToProfile() {
    console.log('Aller au profil');
    this.isProfileMenuOpen = false;
    // ici tu peux router vers la page profil
  }

  goToSettings() {
    console.log('Aller aux paramètres');
    this.isProfileMenuOpen = false;
    // ici tu peux router vers la page paramètres
  }

  logout() {
    console.log('Déconnexion');
    this.isProfileMenuOpen = false;
    // ici tu peux exécuter la déconnexion
  }

 

    toggleSidebar() {
    const sidebar = document.querySelector('.sidebar') as HTMLElement;
    sidebar?.classList.toggle('collapsed');
     this.menuToggle.emit();
    }


  }
