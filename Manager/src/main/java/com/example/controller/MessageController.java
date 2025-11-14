package com.example.controller;

import com.example.entities.Message;
import com.example.service.MessageService;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/messages")
@CrossOrigin(origins = "*")
public class MessageController {

    private final MessageService messageService;
    public MessageController(MessageService messageService) {
        this.messageService = messageService;
    }

    @GetMapping("/{conversationId}")
    public List<Message> getMessages(@PathVariable Long conversationId) {
        return messageService.getMessagesByConversation(conversationId);
    }

    @PostMapping("/send")
    public Message sendMessage(
            @RequestParam Long conversationId,
            @RequestParam Long senderId,
            @RequestParam String text,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String fileUrl) {
        return messageService.sendMessage(conversationId, senderId, text, type, fileUrl);
    }
}
