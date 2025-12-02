package esprit.pfe.chatservice.service;

import esprit.pfe.chatservice.model.ChatMessage;
import esprit.pfe.chatservice.model.Message;

import java.util.List;

public interface MessageService {

    Message save(Message message);

    // existant : conversation privée
    List<Message> getConversation(String senderId, String receiverId);

    // ✅ NOUVEAU : messages d'équipe
    List<Message> getTeamMessages(String teamId);

    // (optionnel mais pratique pour WebSocket)
    Message saveFromChatMessage(ChatMessage chatMessage);
}
