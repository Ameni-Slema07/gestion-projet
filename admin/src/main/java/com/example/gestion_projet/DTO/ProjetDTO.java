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
public class ProjetDTO {
    private Long id;
    private String nom;
    private String description;
    private String statut;
    private String client;
    private String chefProjet;
    private LocalDate dateDebut;
    private LocalDate dateFin;
}
