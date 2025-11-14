package com.example.gestion_projet.service;

import com.example.gestion_projet.entities.Comment;
import com.example.gestion_projet.entities.Task;
import com.example.gestion_projet.repository.CommentRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CommentServiceImpl implements CommentService {

    private final CommentRepository commentRepository;

    public CommentServiceImpl(CommentRepository commentRepository) {
        this.commentRepository = commentRepository;
    }

    @Override
    public Comment addComment(Long taskId, Comment comment) {
        Task task = new Task();
        task.setId(taskId);
        comment.setTask(task);
        return commentRepository.save(comment);
    }

    @Override
    public Comment createComment(Comment comment) {
        return commentRepository.save(comment);
    }

    @Override
    public Comment updateComment(Long id, Comment comment) {
        Comment existingComment = commentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Comment not found"));
        existingComment.setContenu(comment.getContenu());
        // mettre à jour d'autres champs si nécessaire
        return commentRepository.save(existingComment);
    }

    @Override
    public void deleteComment(Long id) {
        commentRepository.deleteById(id);
    }

    @Override
    public Comment getCommentById(Long id) {
        return commentRepository.findById(id).orElse(null);
    }

    @Override
    public List<Comment> getCommentsByTaskId(Long taskId) {
        return commentRepository.findByTaskId(taskId);
    }

    @Override
    public List<Comment> getAllComments() {
        return commentRepository.findAll();
    }
}
