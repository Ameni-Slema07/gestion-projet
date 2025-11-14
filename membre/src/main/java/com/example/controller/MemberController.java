package com.example.controller;

import com.example.gestion_projet.entities.Attachment;
import com.example.gestion_projet.entities.Comment;
import com.example.gestion_projet.entities.Projet;
import com.example.gestion_projet.entities.Task;
import com.example.gestion_projet.enums.Statut;
import com.example.service.MemberService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/member")
public class MemberController {

    private final MemberService memberService;

    public MemberController(MemberService memberService) {
        this.memberService = memberService;
    }

    // 🔹 1. Consulter ses projets
    @GetMapping("/{memberId}/projects")
    public ResponseEntity<List<Projet>> getProjects(@PathVariable Long memberId) {
        return ResponseEntity.ok(memberService.getProjectsForMember(memberId));
    }

    // 🔹 2. Consulter ses tâches
    @GetMapping("/{memberId}/tasks")
    public ResponseEntity<List<Task>> getTasks(@PathVariable Long memberId) {
        return ResponseEntity.ok(memberService.getTasksForMember(memberId));
    }

    // 🔹 3. Mettre à jour le statut d’une tâche
    @PutMapping("/tasks/{taskId}/status")
    public ResponseEntity<Task> updateTaskStatus(@PathVariable Long taskId,
                                                 @RequestParam Statut status) {
        return ResponseEntity.ok(memberService.updateTaskStatus(taskId, status));
    }

    // 🔹 4. Ajouter un commentaire
    @PostMapping("/tasks/{taskId}/comment")
    public ResponseEntity<Comment> addComment(@PathVariable Long taskId,
                                              @RequestParam Long userId,
                                              @RequestBody String content) {
        return ResponseEntity.ok(memberService.addComment(taskId, userId, content));
    }

    // 🔹 5. Uploader un fichier
    @PostMapping("/tasks/{taskId}/upload")
    public ResponseEntity<Attachment> uploadFile(@PathVariable Long taskId,
                                                 @RequestParam Long userId,
                                                 @RequestParam("file") MultipartFile file) throws Exception {
        return ResponseEntity.ok(memberService.uploadAttachment(taskId, userId, file));
    }

    // 🔹 6. Télécharger un fichier
    @GetMapping("/attachments/{attachmentId}/download")
    public ResponseEntity<byte[]> downloadFile(@PathVariable Long attachmentId) {
        Attachment attachment = memberService.downloadAttachment(attachmentId);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + attachment.getFileName() + "\"")
                .body(attachment.getContent());

    }
}
