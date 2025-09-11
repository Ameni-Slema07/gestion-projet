package com.example.gestion_projet.entities;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
@Getter
@Setter
@Entity
@Table(name = "projet")
@Data // Génère getters, setters, toString, equals, hashCode
@NoArgsConstructor // Génère le constructeur sans arguments
@AllArgsConstructor // Génère le constructeur avec tous les arguments
@Builder // Permet le pattern builder
public class Projet {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nom;

    private String description;

    private String statut; // Exemple : "En cours", "Terminé", "En attente"

    private String client;

    private String chefProjet;

    private LocalDate dateDebut;
    private LocalDate dateFin;
}
