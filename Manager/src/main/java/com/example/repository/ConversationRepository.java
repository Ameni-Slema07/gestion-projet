package com.example.repository;

import com.example.entities.Conversation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;


public interface ConversationRepository extends JpaRepository<Conversation, Long> {
}
