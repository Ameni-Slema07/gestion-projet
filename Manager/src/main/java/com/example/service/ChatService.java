package com.example.service;

import com.example.entities.Message;
import com.example.entities.Conversation;
import com.example.repository.MessageRepository;
import com.example.repository.ConversationRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ChatService {

    private final MessageRepository messageRepository;
    private final ConversationRepository conversationRepository;

    public ChatService(MessageRepository messageRepository, ConversationRepository conversationRepository) {
        this.messageRepository = messageRepository;
        this.conversationRepository = conversationRepository;
    }

    public List<Message> getMessagesByConversation(Long conversationId) {
        return messageRepository.findAll().stream()
                .filter(m -> m.getConversation().getId().equals(conversationId))
                .toList();
    }

    public Message sendMessage(Message message) {
        message.setCreatedAt(java.time.LocalDateTime.now());
        return messageRepository.save(message);
    }

    public Conversation createConversation(Conversation conversation) {
        return conversationRepository.save(conversation);
    }
}
