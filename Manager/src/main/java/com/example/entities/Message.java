package com.example.entities;

import com.example.user.entities.User;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
public class Message {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    private User sender; // doit être com.example.user.entities.User

    @ManyToOne
    private Conversation conversation;

    private String text;
    private String type;
    private String fileUrl;
    private LocalDateTime createdAt = LocalDateTime.now();

    // Getters et setters
    public User getSender() { return sender; }
    public void setSender(User sender) { this.sender = sender; }

    public Conversation getConversation() { return conversation; }
    public void setConversation(Conversation conversation) { this.conversation = conversation; }

    public String getText() { return text; }
    public void setText(String text) { this.text = text; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getFileUrl() { return fileUrl; }
    public void setFileUrl(String fileUrl) { this.fileUrl = fileUrl; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
