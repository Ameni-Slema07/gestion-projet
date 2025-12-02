import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { interval, Subscription } from 'rxjs';

import { Project } from '../../../models/project.model';
import { Team } from '../../../models/team.model';
import { UserDTO } from '../../../models/auth/userDTO';
import { ProjectService } from '../../../services/project.service';
import { AccountService } from '../../../services/auth/account.service';
import { ChatService } from '../../../services/chat.service';
import { ChatRoom } from '../../../models/chat-room.model';
import { ChatWindowComponent } from '../../../views/manager/discussions/chat-window/chat-window.component';

@Component({
  selector: 'app-teams-manager',
  standalone: true,
  imports: [CommonModule, FormsModule, ChatWindowComponent],
  templateUrl: './teams-manager.component.html',
  styleUrls: ['./teams-manager.component.css']
})
export class TeamsManagerComponent implements OnInit, OnDestroy {

  me?: UserDTO;
  projects: Project[] = [];
  selectedProjectId?: string;
  teams: Team[] = [];
  newTeamName = '';

  accounts: UserDTO[] = [];
  accountsMap: Record<string, UserDTO> = {};
  memberToAdd: Record<string, string> = {};

  loading = false;
  error?: string;

  selectedTeam: Team | null = null;

  // chat existant pour une équipe
  chatRoomExistsMap: Record<string, boolean> = {};
  // id du chat-room par teamId (optionnel mais utile)
  chatRoomIdMap: Record<string, string> = {};

  // synchronisation automatique
  private autoRefreshSubscription?: Subscription;
  autoRefreshEnabled = true;
  lastRefresh = new Date();

  constructor(
    private projectSvc: ProjectService,
    private accountSvc: AccountService,
    private chatSvc: ChatService
  ) {}

  // ---------------- Lifecycle ----------------

  ngOnInit(): void {
    this.loading = true;
    this.accountSvc.getPrincipal().subscribe({
      next: u => {
        this.me = u;
        this.loadMyProjects(String(u.id));
        this.loadAccounts();
        this.startAutoRefresh();
      },
      error: () => {
        this.error = 'Profil introuvable';
        this.loading = false;
      }
    });
  }

  ngOnDestroy(): void {
    this.stopAutoRefresh();
  }

  // ---------------- Auto refresh ----------------

  private startAutoRefresh(): void {
    if (this.autoRefreshSubscription) {
      this.autoRefreshSubscription.unsubscribe();
    }
    this.autoRefreshSubscription = interval(30000).subscribe(() => {
      if (this.autoRefreshEnabled && this.selectedProjectId) {
        console.log('🔄 Synchronisation automatique...');
        this.refreshData();
      }
    });
  }

  private stopAutoRefresh(): void {
    if (this.autoRefreshSubscription) {
      this.autoRefreshSubscription.unsubscribe();
      this.autoRefreshSubscription = undefined;
    }
  }

  toggleAutoRefresh(): void {
    this.autoRefreshEnabled = !this.autoRefreshEnabled;
    if (this.autoRefreshEnabled) {
      console.log('✅ Synchronisation automatique activée');
      this.startAutoRefresh();
    } else {
      console.log('⏸️ Synchronisation automatique désactivée');
      this.stopAutoRefresh();
    }
  }

  refreshData(): void {
    this.lastRefresh = new Date();
    if (this.selectedProjectId) {
      this.onSelectProject();
      this.loadAccounts();
    }
  }

  // ---------------- Chargement projets / comptes ----------------

  private loadMyProjects(managerId: string): void {
    this.projectSvc.byManager(managerId).subscribe({
      next: ps => {
        this.projects = ps ?? [];
        if (this.projects.length && !this.selectedProjectId) {
          this.selectedProjectId = this.asId(this.projects[0].id);
          this.onSelectProject();
        }
        this.loading = false;
      },
      error: () => {
        this.error = 'Erreur chargement projets';
        this.loading = false;
      }
    });
  }

  private loadAccounts(): void {
    this.accountSvc.listAccounts().subscribe({
      next: list => {
        this.accounts = list ?? [];
        this.accountsMap = Object.fromEntries(
          this.accounts.map(a => [this.asId(a.id), a])
        );
      },
      error: () => {
        this.accounts = [];
        this.accountsMap = {};
      }
    });
  }

  getAccount(id: string | undefined): UserDTO | undefined {
    return id ? this.accountsMap[this.asId(id)] : undefined;
  }

  asId(v: unknown): string {
    return v == null ? '' : String(v);
  }

  // ---------------- Projets / équipes ----------------

  onSelectProject(): void {
    if (!this.selectedProjectId) {
      this.teams = [];
      this.selectedTeam = null;
      return;
    }

    const selectedTeamId = this.selectedTeam ? this.asId(this.selectedTeam.id) : null;

    this.projectSvc.listTeams(this.selectedProjectId).subscribe({
      next: ts => {
        this.teams = ts ?? [];
        if (selectedTeamId) {
          this.selectedTeam = this.teams.find(t => this.asId(t.id) === selectedTeamId) || null;
        } else {
          this.selectedTeam = null;
        }
        this.teams.forEach(team => this.checkChatRoomExists(team));
      },
      error: () => {
        this.teams = [];
        this.selectedTeam = null;
      }
    });
  }

  private checkChatRoomExists(team: Team): void {
    const teamId = this.asId(team.id);
    this.chatSvc.getChatRoom(teamId).subscribe({
      next: room => {
        if (room) {
          this.chatRoomExistsMap[teamId] = true;
          this.chatRoomIdMap[teamId] = room.id || '';
        } else {
          this.chatRoomExistsMap[teamId] = false;
        }
      },
      error: err => {
        if (err.status === 404) {
          this.chatRoomExistsMap[teamId] = false;
        } else {
          console.error('Erreur checkChatRoomExists:', err);
          this.chatRoomExistsMap[teamId] = false;
        }
      }
    });
  }

  // ---------------- Création équipe avec polling ----------------

  createTeam(): void {
    if (!this.me || !this.selectedProjectId || !this.newTeamName.trim()) return;

    const teamName = this.newTeamName.trim();
    const projectId = this.selectedProjectId;

    this.projectSvc
      .createTeam(projectId, teamName, this.asId(this.me.id))
      .subscribe({
        next: createdTeam => {
          console.log('✅ Requête création équipe envoyée:', createdTeam);
          this.newTeamName = '';

          // ✅ Attendre que l'équipe soit vraiment en base avec un ID
          this.waitForTeamCreation(projectId, teamName, 0);
        },
        error: err => {
          console.error('❌ Erreur création équipe:', err);
          this.error = 'Création équipe refusée';
        }
      });
  }

  private waitForTeamCreation(projectId: string, teamName: string, attempt: number): void {
    const maxAttempts = 10;  // max 10 tentatives = 5 secondes
    
    if (attempt >= maxAttempts) {
      console.error('❌ Timeout : équipe non trouvée après 5 secondes');
      this.error = `L'équipe "${teamName}" n'a pas pu être créée`;
      this.refreshData();
      return;
    }

    console.log(`🔍 Tentative ${attempt + 1}/${maxAttempts} : recherche de l'équipe "${teamName}"...`);

    // Recharger les équipes du projet
    this.projectSvc.listTeams(projectId).subscribe({
      next: teams => {
        // Chercher l'équipe par nom
        const newTeam = teams?.find(t => t.name === teamName);

        if (newTeam && newTeam.id) {
          // ✅ Équipe trouvée avec un ID !
          console.log('✅ Équipe trouvée avec ID:', newTeam.id);
          this.createChatForTeam(newTeam, teamName);
        } else {
          // ⏳ Pas encore trouvée, réessayer dans 500ms
          console.log('⏳ Équipe pas encore disponible, nouvelle tentative dans 500ms...');
          setTimeout(() => {
            this.waitForTeamCreation(projectId, teamName, attempt + 1);
          }, 500);
        }
      },
      error: err => {
        console.error('❌ Erreur lors de la vérification:', err);
        // Réessayer quand même
        setTimeout(() => {
          this.waitForTeamCreation(projectId, teamName, attempt + 1);
        }, 500);
      }
    });
  }

  private createChatForTeam(team: Team, teamName: string): void {
    const teamId = this.asId(team.id);
    
    console.log('➡️ Création du chat pour teamId =', teamId);

    const chatRoom: ChatRoom = {
      teamId: teamId,
      name: `Chat ${teamName}`,
      memberIds: []
    };

    this.chatSvc.createChatRoom(chatRoom).subscribe({
      next: room => {
        console.log('✅ Chatroom créé automatiquement:', room);
        this.chatRoomExistsMap[teamId] = true;
        this.chatRoomIdMap[teamId] = room.id || '';
        this.refreshData();
      },
      error: err => {
        console.error('❌ Erreur création chatroom:', err);
        this.refreshData();
      }
    });
  }

  renameTeam(t: Team, newName: string): void {
    if (!this.me || !t.id || !newName.trim()) return;

    this.projectSvc
      .renameTeam(this.asId(t.id), newName.trim(), this.asId(this.me.id))
      .subscribe({
        next: () => {
          console.log('✅ Équipe renommée');
          this.refreshData();
        }
      });
  }

  // ---------------- Suppression équipe + chat ----------------

  deleteTeam(t: Team): void {
    if (!this.me || !t.id) return;

    const teamName = t.name || 'cette équipe';
    const memberCount = t.memberIds?.length || 0;

    if (memberCount > 0) {
      alert(
        `⚠️ Impossible de supprimer l'équipe "${teamName}"\n\n` +
        `Cette équipe contient encore ${memberCount} membre(s).\n\n` +
        `Veuillez d'abord retirer tous les membres de l'équipe avant de la supprimer.`
      );
      return;
    }

    const confirmation = confirm(
      `Voulez-vous vraiment supprimer l'équipe "${teamName}" ?\n\n` +
      `Cette action supprimera également le chat associé.`
    );
    if (!confirmation) return;

    const teamId = this.asId(t.id);

    if (this.chatRoomExistsMap[teamId]) {
      this.chatSvc.deleteChatRoom(teamId).subscribe({
        next: () => {
          console.log('✅ Chat supprimé');
          this.chatRoomExistsMap[teamId] = false;
          this.deleteTeamFromProject(t);
        },
        error: err => {
          console.error('❌ Erreur suppression chat:', err);
          const cont = confirm(
            `Erreur lors de la suppression du chat.\n\n` +
            `Voulez-vous quand même supprimer l'équipe ?`
          );
          if (cont) {
            this.deleteTeamFromProject(t);
          }
        }
      });
    } else {
      this.deleteTeamFromProject(t);
    }
  }

  private deleteTeamFromProject(t: Team): void {
    const teamId = this.asId(t.id);
    const teamName = t.name || 'l\'équipe';

    this.projectSvc
      .deleteTeam(teamId, this.asId(this.me!.id))
      .subscribe({
        next: () => {
          console.log('✅ Équipe supprimée');
          if (this.selectedTeam === t) {
            this.selectedTeam = null;
          }
          alert(`✅ L'équipe "${teamName}" a été supprimée avec succès !`);
          this.refreshData();
        },
        error: err => {
          console.error('❌ Erreur suppression équipe:', err);
          this.error = `Impossible de supprimer l'équipe "${teamName}". ${
            err.error?.message || err.message || 'Erreur serveur'
          }`;
          this.refreshData();
        }
      });
  }

  // ---------------- Membres ----------------

  addMember(t: Team): void {
    const uid = (this.memberToAdd[this.asId(t.id)] || '').trim();
    if (!this.me || !t.id || !uid) return;

    const teamId = this.asId(t.id);

    this.projectSvc
      .addMemberToTeam(teamId, uid, this.asId(this.me.id))
      .subscribe({
        next: () => {
          if (this.chatRoomExistsMap[teamId]) {
            this.chatSvc.addMemberToChatRoom(teamId, uid).subscribe({
              next: () => {
                this.memberToAdd[teamId] = '';
                this.refreshData();
              },
              error: err => {
                console.error('❌ Erreur ajout au chat:', err);
                this.memberToAdd[teamId] = '';
                this.refreshData();
              }
            });
          } else {
            this.memberToAdd[teamId] = '';
            this.refreshData();
          }
        },
        error: err => {
          console.error('❌ Erreur ajout membre à l\'équipe:', err);
        }
      });
  }

  removeMember(t: Team, uid: string): void {
    if (!this.me || !t.id || !uid) return;

    const teamId = this.asId(t.id);

    this.projectSvc
      .removeMemberFromTeam(teamId, uid, this.asId(this.me.id))
      .subscribe({
        next: () => {
          if (this.chatRoomExistsMap[teamId]) {
            this.chatSvc.removeMemberFromChatRoom(teamId, uid).subscribe({
              next: () => this.refreshData(),
              error: err => {
                console.error('❌ Erreur retrait du chat:', err);
                this.refreshData();
              }
            });
          } else {
            this.refreshData();
          }
        },
        error: err => {
          console.error('❌ Erreur retrait membre de l\'équipe:', err);
        }
      });
  }

  usersNotInTeam(t: Team): UserDTO[] {
    const set = new Set((t.memberIds ?? []).map(x => String(x)));
    return this.accounts.filter(a => !set.has(this.asId(a.id)));
  }

  displayUser(u: UserDTO): string {
    const first = u?.firsName ?? '';
    const last = u?.lastName ?? '';
    const email = u?.email ?? '';
    const role = u?.role ?? 'Membre';
    return `${first} ${last} (${email}, ${role})`.trim() || u?.userName || this.asId(u?.id);
  }

  trackTeam = (_i: number, t: Team) => this.asId(t?.id);

  // ---------------- Chat UI ----------------

  toggleChat(team: Team): void {
    if (this.selectedTeam === team) {
      this.selectedTeam = null;
    } else {
      this.selectedTeam = team;
    }
  }

  onCloseChat(): void {
    this.selectedTeam = null;
  }

  getTimeSinceRefresh(): string {
    const seconds = Math.floor((Date.now() - this.lastRefresh.getTime()) / 1000);
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    return `${minutes}m`;
  }

  canDeleteTeam(t: Team): boolean {
    return (t.memberIds?.length || 0) === 0;
  }
}
