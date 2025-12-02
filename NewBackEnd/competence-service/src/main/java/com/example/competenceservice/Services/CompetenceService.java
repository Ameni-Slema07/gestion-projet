package com.example.competenceservice.Services;


import com.example.competenceservice.Entities.Competence;
import com.example.competenceservice.Repositories.CompetenceRepository;
import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;

import java.util.List;


@Service
@RequiredArgsConstructor
public class CompetenceService {

    private final CompetenceRepository competenceRepository;

    /** Ajouter une nouvelle compétence */
    public Competence addCompetence(Competence competence) {
        return competenceRepository.save(competence);
    }

    /** Récupérer toutes les compétences */
    public List<Competence> getAllCompetences() {
        return competenceRepository.findAll();
    }

    /** Récupérer les compétences d’un utilisateur */
    public List<Competence> getCompetencesByUser(String userId) {
        return competenceRepository.findByUserId(userId);
    }

    /** Supprimer une compétence */
    public void deleteCompetence(Long id) {
        competenceRepository.deleteById(id);
    }

    /** Modifier une compétence existante */
    public Competence updateCompetence(Long id, Competence updated) {
        return competenceRepository.findById(id)
                .map(existing -> {
                    existing.setName(updated.getName());
                    existing.setDomain(updated.getDomain());
                    existing.setLevel(updated.getLevel());
                    existing.setYearsOfExperience(updated.getYearsOfExperience());
                    existing.setDescription(updated.getDescription());
                    return competenceRepository.save(existing);
                })
                .orElseThrow(() -> new RuntimeException("Compétence non trouvée"));
    }
}
