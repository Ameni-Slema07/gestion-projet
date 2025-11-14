package com.example.gestion_projet.controller;

import com.example.gestion_projet.entities.Attachment;
import com.example.gestion_projet.service.AttachmentService;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/attachments")
@CrossOrigin(origins = "*")
public class AttachmentController {

    private final AttachmentService attachmentService;

    public AttachmentController(AttachmentService attachmentService) {
        this.attachmentService = attachmentService;
    }

    @GetMapping
    public List<Attachment> getAll() {
        return attachmentService.getAll();
    }

    @GetMapping("/{id}")
    public Attachment getById(@PathVariable Long id) {
        return attachmentService.getById(id);
    }
    @PostMapping("/upload")
    public Attachment uploadFile(
            @RequestParam("file") MultipartFile file,
            @RequestParam(required = false) Long taskId,
            @RequestParam(required = false) Long projetId
    ) throws IOException {
        return attachmentService.uploadFile(file, taskId, projetId);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        attachmentService.delete(id);
    }
}