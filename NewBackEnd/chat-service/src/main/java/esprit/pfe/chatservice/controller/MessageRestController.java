package esprit.pfe.chatservice.controller;

import esprit.pfe.chatservice.model.ChatRoom;
import esprit.pfe.chatservice.model.Message;
import esprit.pfe.chatservice.service.ChatService;
import esprit.pfe.chatservice.service.MessageService;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/messages")
@RequiredArgsConstructor
public class MessageRestController {

    private final MessageService messageService;
    private final ChatService chatService;
    private static final Logger logger = LoggerFactory.getLogger(MessageRestController.class);

    @GetMapping("/conversation/{senderId}/{receiverId}")
    public ResponseEntity<List<Message>> getConversation(
            @PathVariable String senderId,
            @PathVariable String receiverId) {
        List<Message> messages = messageService.getConversation(senderId, receiverId);
        return ResponseEntity.ok(messages);
    }


    @PostMapping("/room")
    public ResponseEntity<ChatRoom> createChatRoom(@RequestBody ChatRoom chatRoom) {
        logger.info("Received chat room creation request: {}", chatRoom);
        return ResponseEntity.ok(chatService.saveChatRoom(chatRoom));
    }

    @PostMapping("/room/add")
    public void addMember(@RequestParam String teamId, @RequestParam String userId) {
        chatService.addMember(teamId, userId);
    }

    @PostMapping("/room/remove")
    public void removeMember(@RequestParam String teamId, @RequestParam String userId) {
        chatService.removeMember(teamId, userId);
    }

    @DeleteMapping("/room/{teamId}")
    public void deleteChatRoom(@PathVariable String teamId) {
        chatService.deleteChatRoom(teamId);
    }

    @GetMapping("/rooms/{userId}")
    public ResponseEntity<List<ChatRoom>> getUserChatRooms(@PathVariable String userId) {
        return ResponseEntity.ok(chatService.getUserChatRooms(userId));
    }

    @GetMapping("/room/{teamId}")
    public ResponseEntity<ChatRoom> getChatRoom(@PathVariable String teamId) {
        return chatService.getChatRoom(teamId, false)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    // ✅ NOUVEAU : récupérer les messages d'une équipe
    @GetMapping("/team/{teamId}")
    public ResponseEntity<List<Message>> getTeamMessages(@PathVariable String teamId) {
        List<Message> messages = messageService.getTeamMessages(teamId);
        return ResponseEntity.ok(messages);
    }
}
