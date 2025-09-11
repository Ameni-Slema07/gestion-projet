package com.example.gestion_projet.DTO;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor    // Génère le constructeur par défaut
@AllArgsConstructor   // Génère le constructeur avec tous les champs
public class UserDTO {
    private Long id;
    private String username;
    private String email;
    private String role;
}
