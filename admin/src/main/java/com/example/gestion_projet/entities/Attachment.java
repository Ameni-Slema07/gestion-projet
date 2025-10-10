package com.example.gestion_projet.entities;

import jakarta.persistence.*;

@Entity
public class Attachment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String fileName;

    @Lob
    private byte[] content;

    private Long taskId;

    private Long projetId;

    // Constructeurs
    public Attachment() {}

    public Attachment(String fileName, byte[] content, Long taskId, Long projetId) {
        this.fileName = fileName;
        this.content = content;
        this.taskId = taskId;
        this.projetId = projetId;
    }

    // Getters et Setters
    public Long getId() {
        return id;
    }

    public String getFileName() {
        return fileName;
    }

    public void setFileName(String fileName) {
        this.fileName = fileName;
    }

    public byte[] getContent() {
        return content;
    }

    public void setContent(byte[] content) {
        this.content = content;
    }

    public Long getTaskId() {
        return taskId;
    }

    public void setTaskId(Long taskId) {
        this.taskId = taskId;
    }

    public Long getProjetId() {
        return projetId;
    }

    public void setProjetId(Long projetId) {
        this.projetId = projetId;
    }
}
