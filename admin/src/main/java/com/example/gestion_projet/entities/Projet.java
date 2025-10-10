package com.example.gestion_projet.entities;

import jakarta.persistence.*;
import lombok.*;

import java.util.List;

@Getter
@Setter
@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Projet {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nom;
    private String description;
    private String client;
    private String chefProjet;
    private String dateDebut;
    private String dateFin;

    // Relation ManyToMany avec User
    @ManyToMany
    @JoinTable(
            name = "projet_members",
            joinColumns = @JoinColumn(name = "projet_id"),
            inverseJoinColumns = @JoinColumn(name = "member_id")
    )
    private List<User> members;


}

