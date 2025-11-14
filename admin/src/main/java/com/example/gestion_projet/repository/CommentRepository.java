package com.example.gestion_projet.repository;

import com.example.gestion_projet.entities.Comment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CommentRepository extends JpaRepository<Comment, Long> {
    List<Comment> findByTaskId(Long taskId); // pour récupérer tous les commentaires d'une tâche
}

