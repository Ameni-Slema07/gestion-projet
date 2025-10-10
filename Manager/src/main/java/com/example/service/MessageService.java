package com.example.service;

import com.example.entities.Conversation;
import com.example.entities.Message;
import com.example.repository.ConversationRepository;
import com.example.repository.MessageRepository;
import com.example.user.entities.User;
import com.example.user.repository.UserRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class MessageService {
    private final MessageRepository messageRepo;
    private final ConversationRepository conversationRepo;
    private final UserRepository userRepo;

    public MessageService(MessageRepository messageRepo, ConversationRepository conversationRepo, UserRepository userRepo) {
        this.messageRepo = messageRepo;
        this.conversationRepo = conversationRepo;
        this.userRepo = userRepo;
    }

    public List<Message> getMessagesByConversation(Long conversationId) {
        Conversation conv = conversationRepo.findById(conversationId).orElseThrow();
        return messageRepo.findByConversationOrderByCreatedAtAsc(conv);
    }

    public Message sendMessage(Long conversationId, Long senderId, String text, String type, String fileUrl) {
        Conversation conv = conversationRepo.findById(conversationId).orElseThrow();
        User sender = userRepo.findById(senderId).orElseThrow();

        Message msg = new Message();
        msg.setConversation(conv);
        msg.setSender(sender);
        msg.setText(text);
        msg.setType(type);
        msg.setFileUrl(fileUrl);

        return messageRepo.save(msg);
    }
}
