package com.example.gestion_projet.DTO;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor    // Génère le constructeur par défaut
@AllArgsConstructor   // Génère le constructeur avec tous les champs
public class TaskDTO {
    private Long id;
    private String titre;
    private String description;
    private LocalDate dateDebut;
    private LocalDate dateFin;
    private String statut;
    private Long projetId;
    private Long userId;     // pour mapper l'utilisateur
    private String priority; // pour mapper l'enum Priority
}
