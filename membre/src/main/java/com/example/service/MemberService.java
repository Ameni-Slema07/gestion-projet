package com.example.service;

import com.example.gestion_projet.entities.*;
import com.example.gestion_projet.enums.Statut;
import com.example.gestion_projet.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@Service
public class MemberService {

    private final TaskRepository taskRepository;
    private final ProjetRepository projetRepository;
    private final CommentRepository commentRepository;
    private final AttachmentRepository attachmentRepository;
    private final UserRepository userRepository;

    public MemberService(TaskRepository taskRepository,
                         ProjetRepository projetRepository,
                         CommentRepository commentRepository,
                         AttachmentRepository attachmentRepository,
                         UserRepository userRepository) {
        this.taskRepository = taskRepository;
        this.projetRepository = projetRepository;
        this.commentRepository = commentRepository;
        this.attachmentRepository = attachmentRepository;
        this.userRepository = userRepository;
    }

    // 🔹 1. Récupérer les projets assignés à un membre
    public List<Projet> getProjectsForMember(Long memberId) {
        return projetRepository.findByMembers_Id(memberId);
    }

    // 🔹 2. Récupérer les tâches assignées à un membre
    public List<Task> getTasksForMember(Long memberId) {
        return taskRepository.findByAssignedUserId(memberId);
    }

    // 🔹 3. Mettre à jour le statut d’une tâche
    public Task updateTaskStatus(Long taskId, Statut statut) {
        Task task = taskRepository.findById(taskId).orElseThrow();
        task.setStatus(statut);
        return taskRepository.save(task);
    }

    // 🔹 4. Ajouter un commentaire sur une tâche
    public Comment addComment(Long taskId, Long userId, String content) {
        Task task = taskRepository.findById(taskId).orElseThrow();
        User user = userRepository.findById(userId).orElseThrow();

        Comment comment = new Comment();
        comment.setContenu(content);
        comment.setAuteur(user);   // ✅ utiliser auteur au lieu de user
        comment.setTask(task);

        return commentRepository.save(comment);
    }

    public Attachment uploadAttachment(Long taskId, Long userId, MultipartFile file) throws IOException {
        // Vérifier si la tâche existe
        Task task = taskRepository.findById(taskId).orElseThrow();
        // Vérifier si l’utilisateur existe
        User user = userRepository.findById(userId).orElseThrow();

        Attachment attachment = new Attachment();
        attachment.setFileName(file.getOriginalFilename());
        attachment.setContent(file.getBytes());
        attachment.setTaskId(taskId);   // ✅ stocke seulement l’ID
        attachment.setProjetId(task.getProjet().getId()); // ✅ récupère l’ID du projet via la tâche

        return attachmentRepository.save(attachment);
    }


    // 🔹 6. Télécharger un fichier
    public Attachment downloadAttachment(Long attachmentId) {
        return attachmentRepository.findById(attachmentId).orElseThrow();
    }
}
