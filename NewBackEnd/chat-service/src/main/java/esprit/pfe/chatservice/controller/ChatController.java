package esprit.pfe.chatservice.controller;

import esprit.pfe.chatservice.model.ChatMessage;
import esprit.pfe.chatservice.model.Message;
import esprit.pfe.chatservice.service.MessageService;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

@Controller
@RequiredArgsConstructor
public class ChatController {

    private final SimpMessagingTemplate messagingTemplate;
    private final MessageService messageService;

    @MessageMapping("/chat")
    public void processMessage(@Payload ChatMessage chatMessage) {
        // ✅ on persiste en tenant compte de teamId
        Message saved = messageService.saveFromChatMessage(chatMessage);

        if (saved.getTeamId() != null) {
            // diffusion aux clients abonnés au topic de l'équipe
            messagingTemplate.convertAndSend(
                    "/topic/team/" + saved.getTeamId(),
                    saved
            );
        } else {
            // mode user-to-user existant
            messagingTemplate.convertAndSendToUser(
                    saved.getReceiverId(),
                    "/queue/messages",
                    saved
            );
        }
    }
}
