package com.example.gestion_projet.DTO;

import lombok.*;
import java.time.LocalDate;

@Builder
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class TaskDTO {

    private Long id;
    private String title;
    private String description;
    private LocalDate dateDebut;
    private LocalDate dateFin;
    private String status;
    private Long projetId;
    private Long assignedToId; // l'utilisateur assigné
    private String priority;
}
