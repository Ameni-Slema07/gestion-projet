package com.example.service;


import com.example.entities.Conversation;
import com.example.repository.ConversationRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ConversationService {
    private final ConversationRepository conversationRepo;

    public ConversationService(ConversationRepository conversationRepo) {
        this.conversationRepo = conversationRepo;
    }

    public List<Conversation> getAllConversations() {
        return conversationRepo.findAll();
    }

    public Conversation getConversation(Long id) {
        return conversationRepo.findById(id).orElseThrow();
    }
}
