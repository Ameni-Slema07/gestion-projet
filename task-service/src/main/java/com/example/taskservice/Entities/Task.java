package com.example.taskservice.Entities;


import com.example.taskservice.Entities.TaskPriority;
import com.example.taskservice.Entities.TaskStatus;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Représente une tâche individuelle appartenant à un projet.
 * Chaque tâche peut être assignée à un utilisateur membre du projet.
 */
@Entity
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor @Builder
@Table(name = "tasks")
public class Task {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Titre court et explicite de la tâche */
    @Column(nullable = false, length = 120)
    private String title;

    /** Description détaillée de la tâche */
    @Column(columnDefinition = "TEXT")
    private String description;

    /** Date de création de la tâche */
    private LocalDateTime createdAt = LocalDateTime.now();

    /** Date limite d’exécution */
    private LocalDate dueDate;

    /** Statut de la tâche (TO_DO, IN_PROGRESS, DONE, etc.) */
    @Enumerated(EnumType.STRING)
    private TaskStatus status = TaskStatus.TO_DO;

    /** Priorité de la tâche */
    @Enumerated(EnumType.STRING)
    private TaskPriority priority = TaskPriority.MEDIUM;

    /** ID du projet auquel appartient la tâche (project-service) */
    @Column(nullable = false)
    private Long projectId;

    /** ID de l’utilisateur assigné à cette tâche (auth-service) */
    private String assignedUserId;

    /** Indique si la tâche est archivée */
    private boolean archived = false;
    @Column(nullable = true)
    private Integer duration;
}
