package com.example.controller;

import com.example.entities.Conversation;
import com.example.service.ConversationService;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/conversations")
@CrossOrigin(origins = "*")
public class ConversationController {

    private final ConversationService conversationService;

    public ConversationController(ConversationService conversationService) {
        this.conversationService = conversationService;
    }

    @GetMapping
    public List<Conversation> getAll() {
        return conversationService.getAllConversations();
    }

    @GetMapping("/{id}")
    public Conversation getById(@PathVariable Long id) {
        return conversationService.getConversation(id);
    }
}
