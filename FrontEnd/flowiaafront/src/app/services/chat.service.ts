import { Injectable } from '@angular/core';
import * as Stomp from 'stompjs';
import SockJS from 'sockjs-client';
import { Observable, Subject, of, throwError } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Message } from '../models/message.model';
import { ChatRoom } from '../models/chat-room.model';
import { catchError, map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class ChatService {

  private host = 'http://localhost:8090';

  private stompClient: any;
  private messageSubject: Subject<Message> = new Subject<Message>();

  private isConnecting = false;
  private isConnected = false;
  private subscriptions: Map<string, any> = new Map();


  constructor(private http: HttpClient) {}

  // Connexion WebSocket pour un utilisateur
  connect(userId: string): void {
    if (this.isConnecting || this.isConnected) {
      console.log('⚠️ Déjà connecté ou connexion en cours');
      return;
    }

    if (!userId) {
      console.warn('⚠️ Aucun userId fourni pour la connexion WebSocket');
      return;
    }

    this.isConnecting = true;
    console.log('🔄 Tentative de connexion WebSocket pour l\'utilisateur:', userId);

    try {
      const socket = new SockJS(`${this.host}/ws`);
      this.stompClient = Stomp.over(socket);

      // désactiver les logs verbeux de STOMP
      this.stompClient.debug = () => {};

      this.stompClient.connect(
        {},
        (frame: any) => {
          console.log('✅ WebSocket connecté:', frame);
          this.isConnecting = false;
          this.isConnected = true;
        },
        (error: any) => {
          console.error('❌ Erreur connexion WebSocket:', error);
          this.isConnecting = false;
          this.isConnected = false;

          // tentative de reconnexion
          console.log('🔄 Nouvelle tentative dans 5 secondes...');
          setTimeout(() => this.connect(userId), 5000);
        }
      );
    } catch (error) {
      console.error('❌ Exception lors de la connexion WebSocket:', error);
      this.isConnecting = false;
      this.isConnected = false;
    }
  }

  subscribeToTeam(teamId: string): void {
    if (!this.isConnected) {
      console.warn('⚠️ WebSocket non connecté. La souscription sera tentée après la connexion.');
      // Queue up the subscription or handle reconnection logic more gracefully.
      // For now, we'll rely on the component to retry if needed.
      return;
    }

    if (this.subscriptions.has(teamId)) {
      console.log(`✅ Déjà souscrit au salon ${teamId}`);
      return;
    }

    console.log(`🔄 Souscription au salon ${teamId}`);
    const subscription = this.stompClient.subscribe(
      `/topic/team/${teamId}`,
      (message: any) => {
        try {
          const parsed: Message = JSON.parse(message.body);
          console.log(`📨 Message reçu de ${teamId}:`, parsed);
          this.messageSubject.next(parsed);
        } catch (e) {
          console.error('❌ Erreur parsing message:', e, message.body);
        }
      }
    );

    this.subscriptions.set(teamId, subscription);
  }

  unsubscribeFromTeam(teamId: string): void {
    if (this.subscriptions.has(teamId)) {
      console.log(`🔌 Annulation de la souscription au salon ${teamId}`);
      this.subscriptions.get(teamId)!.unsubscribe();
      this.subscriptions.delete(teamId);
    }
  }

  // Envoi d'un message (utilise teamId si présent)
  sendMessage(message: Message): void {
    if (!this.stompClient || !this.isConnected) {
      console.error('❌ WebSocket non connecté, impossible d\'envoyer le message', message);
      return;
    }

    try {
      // backend: @MessageMapping("/chat")
      this.stompClient.send('/app/chat', {}, JSON.stringify(message));
      console.log('📤 Message envoyé:', message);
    } catch (error) {
      console.error('❌ Erreur envoi message:', error);
    }
  }

  // flux Reactif des messages reçus
  getMessages(): Observable<Message> {
    return this.messageSubject.asObservable();
  }

  // récupération des salons d'un user
  getUserChatRooms(userId: string): Observable<ChatRoom[]> {
    return this.http
      .get<ChatRoom[]>(`${this.host}/api/messages/rooms/${userId}`)
      .pipe(catchError(this.handleError));
  }

  // ✅ historique des messages d'une équipe (teamId = id du ChatRoom)
  getTeamMessages(teamId: string): Observable<Message[]> {
    return this.http
      .get<Message[]>(`${this.host}/api/messages/team/${teamId}`)
      .pipe(catchError(this.handleError));
  }

  // création d'un salon
  createChatRoom(chatRoom: ChatRoom): Observable<ChatRoom> {
    if (!chatRoom?.teamId) {
      console.error('❌ Tentative de création de chat room sans teamId !', chatRoom);
      return throwError(() => new Error('Impossible de créer un salon de discussion sans ID d\'équipe.'));
    }
    console.log('Création chat room:', chatRoom);
    return this.http
      .post<ChatRoom>(`${this.host}/api/messages/room`, chatRoom)
      .pipe(catchError(this.handleError));
  }

  addMemberToChatRoom(teamId: string, userId: string): Observable<void> {
    return this.http
      .post<void>(
        `${this.host}/api/messages/room/add?teamId=${teamId}&userId=${userId}`,
        null
      )
      .pipe(catchError(this.handleError));
  }

  removeMemberFromChatRoom(teamId: string, userId: string): Observable<void> {
    return this.http
      .post<void>(
        `${this.host}/api/messages/room/remove?teamId=${teamId}&userId=${userId}`,
        null
      )
      .pipe(catchError(this.handleError));
  }

  deleteChatRoom(teamId: string): Observable<void> {
    return this.http
      .delete<void>(`${this.host}/api/messages/room/${teamId}`)
      .pipe(catchError(this.handleError));
  }

  getChatRoom(teamId: string): Observable<ChatRoom> {
    return this.http
      .get<ChatRoom>(`${this.host}/api/messages/room/${teamId}`)
      .pipe(catchError(this.handleError));
  }

  chatRoomExists(teamId: string): Observable<boolean> {
    return this.http
      .get<ChatRoom>(`${this.host}/api/messages/room/${teamId}`)
      .pipe(
        map(() => true),
        catchError(err => {
          if (err.status === 404) {
            return of(false);
          }
          return throwError(() => err);
        })
      );
  }

  disconnect(): void {
    if (this.stompClient && this.isConnected) {
      try {
        this.subscriptions.forEach((sub, teamId) => {
          console.log(`🔌 Annulation de la souscription au salon ${teamId} avant déconnexion`);
          sub.unsubscribe();
        });
        this.subscriptions.clear();
        this.stompClient.disconnect(() => {
          console.log('🔌 WebSocket déconnecté');
          this.isConnected = false;
        });
      } catch (error) {
        console.error('❌ Erreur lors de la déconnexion:', error);
      }
    }
  }

  // gestion centralisée des erreurs HTTP
  private handleError(error: any): Observable<never> {
    console.error('❌ Erreur HTTP:', error);
    let errorMessage = 'Une erreur est survenue';

    if (error?.error instanceof ErrorEvent) {
      errorMessage = `Erreur: ${error.error.message}`;
    } else if (error) {
      errorMessage = `Code: ${error.status}, Message: ${error.message}`;
    }

    return throwError(() => new Error(errorMessage));
  }
}
