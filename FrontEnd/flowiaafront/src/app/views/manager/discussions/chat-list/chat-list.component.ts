
import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChatService } from '../../../../services/chat.service';
import { AccountService } from '../../../../services/auth/account.service';
import { ChatRoom } from '../../../../models/chat-room.model';
import { UserDTO } from '../../../../models/auth/userDTO';

@Component({
  selector: 'app-chat-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './chat-list.component.html',
  styleUrls: ['./chat-list.component.css']
})
export class ChatListComponent implements OnInit {

  @Output() chatRoomSelected = new EventEmitter<ChatRoom>();
  chatRooms: ChatRoom[] = [];
  currentUser!: UserDTO;

  constructor(
    private chatService: ChatService,
    private accountService: AccountService
  ) { }

  ngOnInit(): void {
    this.accountService.getPrincipal().subscribe(user => {
      this.currentUser = user;
      this.chatService.getUserChatRooms(user.userName).subscribe(rooms => {
        this.chatRooms = rooms;
      });
    });
  }

  selectChatRoom(chatRoom: ChatRoom) {
    this.chatRoomSelected.emit(chatRoom);
  }
}
