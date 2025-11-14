package com.example.gestion_projet.DTO;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProjetDTO {
    private Long id;
    private String nom;
    private String description;
    private String statut;
    private String client;
    private String chefProjet;
    private String dateDebut;
    private String dateFin;
}
