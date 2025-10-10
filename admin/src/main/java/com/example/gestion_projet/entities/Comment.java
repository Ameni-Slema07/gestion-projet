package com.example.gestion_projet.entities;

import java.time.LocalDateTime;

import jakarta.persistence.*;

    @Entity
    public class Comment {

        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;

        @Column(columnDefinition = "TEXT")
        private String contenu;  // contenu du commentaire

        private LocalDateTime date;

        @ManyToOne
        @JoinColumn(name = "auteur_id")
        private User auteur;     // l'auteur du commentaire

        @ManyToOne
        @JoinColumn(name = "task_id")
        private Task task;       // tâche associée au commentaire

        // 🔹 Constructeurs
        public Comment() {
            this.date = LocalDateTime.now();
        }

        public Comment(String contenu, User auteur, Task task) {
            this.contenu = contenu;
            this.auteur = auteur;
            this.task = task;
            this.date = LocalDateTime.now();
        }


        // 🔹 Getters
        public Long getId() {
            return id;
        }

        public String getContenu() {
            return contenu;
        }

        public LocalDateTime getDate() {
            return date;
        }

        public User getAuteur() {
            return auteur;
        }

        public Task getTask() {
            return task;
        }

        // 🔹 Setters
        public void setId(Long id) {
            this.id = id;
        }

        public void setContenu(String contenu) {
            this.contenu = contenu;
        }

        public void setDate(LocalDateTime date) {
            this.date = date;
        }

        public void setAuteur(User auteur) {
            this.auteur = auteur;
        }

        public void setTask(Task task) {
            this.task = task;
        }
    }
