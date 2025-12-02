import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AccountService } from '../../../services/auth/account.service';
import { ChatService } from '../../../services/chat.service';
import { ChatRoom } from '../../../models/chat-room.model';
import { ChatWindowComponent } from '../../manager/discussions/chat-window/chat-window.component';
import { UserDTO } from '../../../models/auth/userDTO';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule, ChatWindowComponent],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent implements OnInit {
  @Input() isOpen = true;
  @Output() toggleSidebarEvent = new EventEmitter();
  userRole: 'Admin' | 'Manager' | 'Membre' = 'Membre';
  chatRooms: ChatRoom[] = [];
  currentUser?: UserDTO;
  
  // Pour le chat
  selectedChatRoom: ChatRoom | null = null;

  constructor(
    public router: Router,
    private account: AccountService,
    private chatService: ChatService
  ) {}

  ngOnInit(): void {
    this.account.getPrincipal().subscribe({
      next: (u) => {
        this.currentUser = u;
        this.userRole = this.normalizeRole(u?.role);
        if (u && u.id) {
          this.loadChatRooms(u.id);
        }
      },
      error: () => this.userRole = this.normalizeRole(this.readRoleFromStorage())
    });
  }

  loadChatRooms(userId: string): void {
    this.chatService.getUserChatRooms(userId).subscribe({
      next: (rooms) => {
        this.chatRooms = rooms;
        console.log('✅ ChatRooms chargés:', this.chatRooms);
      },
      error: (err) => console.error('Error loading chat rooms', err)
    });
  }

openChats: Map<string, ChatRoom> = new Map();

openChat(chatRoom: ChatRoom): void {
  console.log('✅ Chat sélectionné:', chatRoom);
  this.openChats.set(chatRoom.teamId, chatRoom);
}

closeChat(teamId: string): void {
  this.openChats.delete(teamId);
}

  private readRoleFromStorage(): string | null {
    const u = this.safeParse(localStorage.getItem('user'));
    return u?.role ?? localStorage.getItem('role');
  }

  private normalizeRole(raw: unknown): 'Admin' | 'Manager' | 'Membre' {
    const v = String(raw ?? '').trim().toLowerCase();
    if (v === '1' || v.includes('admin')) return 'Admin';
    if (v === '2' || v.includes('manager')) return 'Manager';
    if (v === '3' || v.includes('membre') || v.includes('member')) return 'Membre';
    return 'Membre';
  }

  private safeParse(s: string | null): any {
    try { return s ? JSON.parse(s) : null; } catch { return null; }
  }

  toggleSidebar(): void { this.toggleSidebarEvent.emit(); }
  
  logout(): void {
    localStorage.clear();
    this.router.navigate(['/login']);
  }
}
