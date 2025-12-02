import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface ChatRoom {
  teamId: string;
  name: string;
}

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  private readonly openChatRooms = new BehaviorSubject<ChatRoom[]>([]);
  public readonly openChatRooms$ = this.openChatRooms.asObservable();

  public openChat(room: ChatRoom) {
    const currentRooms = this.openChatRooms.getValue();
    if (!currentRooms.find(r => r.teamId === room.teamId)) {
      this.openChatRooms.next([...currentRooms, room]);
    }
  }

  public closeChat(teamId: string) {
    const currentRooms = this.openChatRooms.getValue();
    this.openChatRooms.next(currentRooms.filter(r => r.teamId !== teamId));
  }
}
