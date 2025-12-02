package esprit.pfe.chatservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class ChatMessage {
    private String senderId;
    private String receiverId; // Can be a user ID or a team ID
    private String content;
    private MessageType type; // e.g., CHAT, JOIN, LEAVE
}
