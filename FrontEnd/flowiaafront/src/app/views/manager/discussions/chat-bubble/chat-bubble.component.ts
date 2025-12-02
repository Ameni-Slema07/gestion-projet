import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'app-chat-bubble',
  standalone:true,
  templateUrl: './chat-bubble.component.html',
  styleUrls: ['./chat-bubble.component.css']
})
export class ChatBubbleComponent {
  @Output() toggleMenu = new EventEmitter<void>();

  onClick() {
    this.toggleMenu.emit();
  }
}
