package com.example.gestion_projet.entities;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "users")
@Data // ✅ génère getters et setters automatiquement
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String username; // Lombok générera getUsername() et setUsername()

    private String email;

    private String role;
}
