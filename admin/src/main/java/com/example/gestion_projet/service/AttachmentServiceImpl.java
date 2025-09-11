package com.example.gestion_projet.service.impl;

import com.example.gestion_projet.entities.Attachment;
import com.example.gestion_projet.repository.AttachmentRepository;
import com.example.gestion_projet.service.AttachmentService;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.List;
import java.util.UUID;

@Service
public class AttachmentServiceImpl implements AttachmentService {

    private final AttachmentRepository attachmentRepository;
    private final Path uploadDir = Paths.get("uploads");

    public AttachmentServiceImpl(AttachmentRepository attachmentRepository) throws IOException {
        this.attachmentRepository = attachmentRepository;
        if (!Files.exists(uploadDir)) {
            Files.createDirectories(uploadDir);
        }
    }

    @Override
    public List<Attachment> getAll() {
        return attachmentRepository.findAll();
    }

    @Override
    public Attachment getById(Long id) {
        return attachmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Attachment not found"));
    }

    @Override
    public Attachment uploadFile(MultipartFile file, Long taskId, Long projetId) throws IOException {
        String extension = getFileExtension(file.getOriginalFilename());
        String uniqueFileName = UUID.randomUUID() + "." + extension;

        Path filePath = uploadDir.resolve(uniqueFileName);
        Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

        Attachment attachment = new Attachment();
        attachment.setNomFichier(file.getOriginalFilename());
        attachment.setType(extension);
        attachment.setUrl(filePath.toString());

        // TODO : lier Task et Projet si nécessaire
        return attachmentRepository.save(attachment);
    }

    @Override
    public void delete(Long id) {
        Attachment attachment = getById(id);
        try {
            Files.deleteIfExists(Paths.get(attachment.getUrl()));
        } catch (IOException e) {
            e.printStackTrace();
        }
        attachmentRepository.deleteById(id);
    }

    private String getFileExtension(String fileName) {
        int index = fileName.lastIndexOf(".");
        return index > 0 ? fileName.substring(index + 1) : "";
    }
}
