package com.example.gestion_projet.service;


import com.example.gestion_projet.entities.Attachment;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

public interface AttachmentService {

    List<Attachment> getAll();
    Attachment getById(Long id);
    Attachment uploadFile(MultipartFile file, Long taskId, Long projetId) throws IOException;
    void delete(Long id);

    // ✅ Pour MemberController
    Attachment saveAttachment(Long taskId, MultipartFile file) throws IOException;
    byte[] downloadAttachment(Long attachmentId);
}
