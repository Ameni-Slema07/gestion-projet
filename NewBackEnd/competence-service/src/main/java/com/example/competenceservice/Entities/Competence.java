package com.example.competenceservice.Entities;



import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Table(name = "competences")
public class Competence {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Nom de la compétence (ex: "Spring Boot") */
    @Column(nullable = false, length = 100)
    private String name;

    /** Domaine lié à la compétence (ex: "Backend", "Frontend", "IA") */
    @Column(length = 100)
    private String domain;

    /** Niveau (Beginner, Intermediate, Expert) */
    @Column(length = 50)
    private String level;

    /** Années d’expérience dans cette compétence */
    private int yearsOfExperience;

    /** Description ou détails de la compétence */
    @Column(columnDefinition = "TEXT")
    private String description;

    /** Date d’ajout de la compétence */
    private LocalDate addedAt = LocalDate.now();

    /** Référence logique vers l’utilisateur (depuis auth-service) */
    @Column(nullable = false)
    private String userId;
}
