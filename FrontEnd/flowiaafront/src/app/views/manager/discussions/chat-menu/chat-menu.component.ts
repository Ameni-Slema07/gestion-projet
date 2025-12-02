import { Component, OnInit, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { UserDTO } from '../../../../models/auth/userDTO';
import { ChatRoom } from '../../../../models/chat-room.model';
import { Team } from '../../../../models/team.model';
import { ProjectService } from '../../../../services/project.service';
import { ChatService } from '../../../../services/chat.service';

@Component({
  selector: 'app-chat-menu',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './chat-menu.component.html',
  styleUrls: ['./chat-menu.component.css']
})
export class ChatMenuComponent implements OnInit {
  @Input() currentUser?: UserDTO;
  
  chatRooms: ChatRoom[] = [];
  teamsMap: Map<string, Team> = new Map();
  loading = false;
  error?: string;

  constructor(
    private projectSvc: ProjectService,
    private chatSvc: ChatService,
    private router: Router // ✅ Ajout du Router
  ) {}

  ngOnInit(): void {
    this.loadUserChats();
  }

  private loadUserChats(): void {
    if (!this.currentUser) return;
    this.loading = true;
    const userId = String(this.currentUser.id);

    this.projectSvc.byManager(userId).subscribe({
      next: projects => {
        const teamPromises = projects.map(p =>
          this.projectSvc.listTeams(String(p.id)).toPromise()
        );
        Promise.all(teamPromises).then(teamArrays => {
          const allTeams = teamArrays.flat().filter(t => t != null) as Team[];
          const myTeams = allTeams.filter(team =>
            team.memberIds?.includes(userId)
          );
          myTeams.forEach(team => {
            this.teamsMap.set(String(team.id), team);
          });
          this.loadChatRooms(myTeams);
        }).catch(() => {
          this.error = 'Erreur chargement des équipes';
          this.loading = false;
        });
      },
      error: () => {
        this.error = 'Erreur chargement des projets';
        this.loading = false;
      }
    });
  }

  private loadChatRooms(teams: Team[]): void {
    const chatRoomPromises = teams.map(team =>
      this.chatSvc.getChatRoom(String(team.id)).toPromise()
        .catch(() => null)
    );
    Promise.all(chatRoomPromises).then(rooms => {
      this.chatRooms = rooms.filter(r => r != null) as ChatRoom[];
      this.loading = false;
      console.log('✅ ChatRooms chargés:', this.chatRooms);
    });
  }

  // ✅ Navigation au lieu d'événement
  selectChatRoom(chatRoom: ChatRoom): void {
    const team = this.teamsMap.get(chatRoom.teamId);
    if (team) {
      console.log('✅ Navigation vers chat:', chatRoom.name);
      // Navigation vers le ChatWindow avec le teamId
      this.router.navigate(['/Manager/chat', chatRoom.teamId]);
    } else {
      console.error('❌ Team introuvable pour teamId:', chatRoom.teamId);
      this.error = `Équipe introuvable pour ce chat`;
    }
  }

  getTeamName(chatRoom: ChatRoom): string {
    const team = this.teamsMap.get(chatRoom.teamId);
    return team?.name || 'Équipe inconnue';
  }

  getMemberCount(chatRoom: ChatRoom): number {
    return chatRoom.memberIds?.length || 0;
  }

  trackChatRoom = (_i: number, room: ChatRoom) => room.id || room.teamId;
}
