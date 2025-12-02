package esprit.pfe.chatservice.model;

import esprit.pfe.chatservice.dto.MessageType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ChatMessage {

    private Long id;                  // optionnel : utilisé si tu renvoies l'id du Message persisté

    private String content;           // texte du message

    private String senderId;          // identifiant de l'expéditeur (userName ou id)
    private String receiverId;        // identifiant du destinataire (userName/id OU teamId)

    private String teamId;            // ✅ identifiant de l'équipe (pour les chats d'équipe)

    private LocalDateTime timestamp;  // date/heure d'envoi

    private MessageStatus status;     // SENT, DELIVERED, READ...

    private MessageType type;         // CHAT, JOIN, LEAVE, SYSTEM...
}
