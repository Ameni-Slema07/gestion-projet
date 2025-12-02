import {
  Component,
  Output,
  EventEmitter,
  OnInit,
  OnDestroy,
  Input,
  ViewChild,
  ElementRef,
  AfterViewChecked
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChatService } from '../../../../services/chat.service';
import { AccountService } from '../../../../services/auth/account.service';
import { ChatRoom } from '../../../../models/chat-room.model';
import { UserDTO } from '../../../../models/auth/userDTO';
import { Message } from '../../../../models/message.model';

@Component({
  selector: 'app-chat-window',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chat-window.component.html',
  styleUrls: ['./chat-window.component.css']
})
export class ChatWindowComponent implements OnInit, OnDestroy, AfterViewChecked {
  @Input() conversation!: ChatRoom;          // la room courante
  @Input() currentUser?: UserDTO;
  @Output() closeWindow = new EventEmitter<void>();

  @ViewChild('messagesContainer') private messagesContainer!: ElementRef;

  messages: Message[] = [];
  newMessage = '';

  // profils par username (senderId = username)
  accountsMap: Record<string, UserDTO> = {};
  private loadingSenders = new Set<string>();

  // UI
  isMinimized = false;
  private shouldScrollToBottom = false;

  // compteur de nouveaux messages reçus pendant que la fenêtre est minimisée
  unreadCount = 0;

  private userColorMap: Record<string, string> = {};

  constructor(
    private chatService: ChatService,
    private accountService: AccountService
  ) {}

  ngOnInit(): void {
    if (!this.conversation || !this.conversation.teamId) {
      console.warn('Aucune conversation / teamId fourni au chat-window');
      return;
    }

    // profil de l'utilisateur courant
    this.accountService.getPrincipal().subscribe(user => {
      if (!user) {
        console.error('Utilisateur courant introuvable');
        return;
      }
      this.currentUser = user;
      this.initChat();
    });
  }

  ngAfterViewChecked(): void {
    if (this.shouldScrollToBottom && this.messagesContainer) {
      this.scrollToBottom();
      this.shouldScrollToBottom = false;
    }
  }

  private initChat(): void {
    if (!this.currentUser) return;

    // identifiant WebSocket = username
    this.chatService.connect(this.currentUser.userName);

    // rejoindre le salon de l'équipe
    this.chatService.subscribeToTeam(this.conversation.teamId);

    // historique
    this.chatService
      .getTeamMessages(this.conversation.teamId)
      .subscribe(history => {
        this.messages = history || [];
        this.shouldScrollToBottom = true;
      });

    // temps réel
    this.chatService.getMessages().subscribe(msg => {
      if (String(msg.teamId) === String(this.conversation!.teamId)) {
        // éviter les doublons
        if (!this.messages.find(m => m.id === msg.id)) {
          this.messages.push(msg);

          // si la fenêtre est ouverte -> scroll, sinon compter comme non-lu
          if (this.isMinimized) {
            this.unreadCount++;
          } else {
            this.shouldScrollToBottom = true;
          }
        }
      }
    });
  }

  ngOnDestroy(): void {
    if (this.conversation && this.conversation.teamId) {
      this.chatService.unsubscribeFromTeam(this.conversation.teamId);
    }
  }

  // ===== Envoi message: senderId = username =====

  sendMessage(): void {
    if (!this.newMessage.trim() || !this.currentUser || !this.conversation) return;

    const msg: Message = {
      content: this.newMessage.trim(),
      senderId: this.currentUser.userName,
      receiverId: this.conversation.teamId,
      teamId: this.conversation.teamId,
      timestamp: new Date().toISOString(),
      type: 'CHAT'
    };

    this.chatService.sendMessage(msg);
    this.messages.push(msg);
    this.newMessage = '';
    this.shouldScrollToBottom = true;
  }

  // ===== Profils des senders via username =====

  getSender(userName: string | undefined): UserDTO | undefined {
    if (!userName) return undefined;
    const key = String(userName);

    const cached = this.accountsMap[key];
    if (cached) return cached;

    if (this.loadingSenders.has(key)) return undefined;

    this.loadingSenders.add(key);
    this.accountService.getPrincipalByUsername(key).subscribe({
      next: u => {
        this.accountsMap[key] = u;
        this.userColorMap[key] = this.computeUserColor(key);
        this.loadingSenders.delete(key);
      },
      error: () => {
        this.loadingSenders.delete(key);
      }
    });

    return undefined;
  }

  displaySender(userName: string | undefined): string {
    const u = this.getSender(userName);
    if (!u) return String(userName || '-');
    const first = u.firsName || '';
    const last = u.lastName || '';
    return (first + ' ' + last).trim() || u.email || String(userName);
  }

  getAvatar(userName: string | undefined): string {
    const u = this.getSender(userName);
    if (u && (u as any).avatarUrl) {
      return (u as any).avatarUrl;
    }
    return 'https://i.pravatar.cc/40?u=' + encodeURIComponent(userName || 'x');
  }

  getMemberCount(): number {
    return this.conversation?.memberIds?.length || 0;
  }

  formatTime(timestamp: string | Date | undefined): string {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'À l\'instant';
    if (diffMins < 60) return `Il y a ${diffMins} min`;
    if (diffMins < 1440) return `Il y a ${Math.floor(diffMins / 60)} h`;
    return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  }

  trackMessage(index: number, message: Message): any {
    return message.id || index;
  }

  isOwnMessage(msg: Message): boolean {
    return msg.senderId === this.currentUser?.userName;
  }

  isOtherMessage(msg: Message): boolean {
    return !this.isOwnMessage(msg);
  }

  getMessageColor(userName: string | undefined): string | null {
    if (!userName || userName === this.currentUser?.userName) {
      return null;
    }
    return this.userColorMap[userName] || this.computeUserColor(userName);
  }

  private computeUserColor(userName: string): string {
    const palette = [
      '#6e3cff',
      '#c41d7f',
      '#0ea5e9',
      '#10b981',
      '#f97316',
      '#e11d48',
      '#14b8a6',
      '#6366f1'
    ];
    let hash = 0;
    for (let i = 0; i < userName.length; i++) {
      hash = (hash * 31 + userName.charCodeAt(i)) >>> 0;
    }
    return palette[hash % palette.length];
  }

  // ===== UI fenêtre, gestion compteur non-lus =====

  toggleMinimize(): void {
    this.isMinimized = !this.isMinimized;
    if (!this.isMinimized) {
      // quand on ré‑ouvre la fenêtre, on considère tout lu
      this.unreadCount = 0;
      this.shouldScrollToBottom = true;
    }
  }

  closeChat(): void {
    this.closeWindow.emit();
  }

  private scrollToBottom(): void {
    try {
      this.messagesContainer.nativeElement.scrollTop =
        this.messagesContainer.nativeElement.scrollHeight;
    } catch {}
  }
}
