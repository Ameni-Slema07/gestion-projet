package com.example.gestion_projet.service;

import com.example.gestion_projet.entities.Attachment;
import com.example.gestion_projet.repository.AttachmentRepository;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Optional;

@Service
public class AttachmentServiceImpl implements AttachmentService {

    private final AttachmentRepository attachmentRepository;

    public AttachmentServiceImpl(AttachmentRepository attachmentRepository) {
        this.attachmentRepository = attachmentRepository;
    }

    @Override
    public Attachment uploadFile(MultipartFile file, Long taskId, Long projetId) throws IOException {
        Attachment attachment = new Attachment();
        attachment.setTaskId(taskId);
        attachment.setProjetId(projetId);
        attachment.setFileName(file.getOriginalFilename());
        attachment.setContent(file.getBytes());
        return attachmentRepository.save(attachment);
    }

    @Override
    public Attachment saveAttachment(Long taskId, MultipartFile file) throws IOException {
        // Si saveAttachment doit juste sauvegarder pour une tâche sans projet
        return uploadFile(file, taskId, null);
    }

    @Override
    public byte[] downloadAttachment(Long attachmentId) {
        Optional<Attachment> attachmentOpt = attachmentRepository.findById(attachmentId);
        return attachmentOpt.map(Attachment::getContent).orElse(new byte[0]);
    }

    @Override
    public List<Attachment> getAll() {
        return attachmentRepository.findAll();
    }

    @Override
    public Attachment getById(Long id) {
        return attachmentRepository.findById(id).orElse(null);
    }

    @Override
    public void delete(Long id) {
        attachmentRepository.deleteById(id);
    }
}
