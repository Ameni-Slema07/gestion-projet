package com.example.competenceservice.Repositories;

import com.example.competenceservice.Entities.Competence;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CompetenceRepository extends JpaRepository<Competence, Long> {

    /** Récupérer toutes les compétences d’un utilisateur */
    List<Competence> findByUserId(String userId);

    /** Rechercher par nom de compétence (optionnel) */
    List<Competence> findByNameContainingIgnoreCase(String name);
}
