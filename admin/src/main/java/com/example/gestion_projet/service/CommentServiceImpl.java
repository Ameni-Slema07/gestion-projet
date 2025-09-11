package com.example.gestion_projet.service;

import com.example.gestion_projet.entities.Comment;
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
    public Comment createComment(Comment comment) {
        return commentRepository.save(comment);
    }

    @Override
    public Comment updateComment(Long id, Comment comment) {
        return commentRepository.findById(id)
                .map(existing -> {
                    existing.setContenu(comment.getContenu());
                    existing.setAuteur(comment.getAuteur());
                    existing.setTask(comment.getTask());
                    return commentRepository.save(existing);
                })
                .orElseThrow(() -> new RuntimeException("Comment not found with id " + id));
    }

    @Override
    public void deleteComment(Long id) {
        if (!commentRepository.existsById(id)) {
            throw new RuntimeException("Comment not found with id " + id);
        }
        commentRepository.deleteById(id);
    }

    @Override
    public Comment getCommentById(Long id) {
        return commentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Comment not found with id " + id));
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
