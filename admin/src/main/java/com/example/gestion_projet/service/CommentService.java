package com.example.gestion_projet.service;

import com.example.gestion_projet.entities.Comment;


import java.util.List;

public interface CommentService {
    Comment createComment(Comment comment);
    Comment updateComment(Long id, Comment comment);
    void deleteComment(Long id);
    Comment getCommentById(Long id);
    List<Comment> getCommentsByTaskId(Long taskId);
    List<Comment> getAllComments();

    // ✅ Pour MemberController
    Comment addComment(Long taskId, Comment comment);
}
