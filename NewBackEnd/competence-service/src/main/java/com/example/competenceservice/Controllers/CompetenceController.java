package com.example.competenceservice.Controllers;

import com.example.competenceservice.Entities.Competence;
import com.example.competenceservice.Services.CompetenceService;
import lombok.RequiredArgsConstructor;

import org.springframework.web.bind.annotation.*;

import java.util.List;


@RestController
@RequestMapping("/api/competences")
@RequiredArgsConstructor

public class CompetenceController {

    private final CompetenceService competenceService;

    /** Ajouter une compétence */
    @PostMapping
    public Competence create(@RequestBody Competence competence) {
        return competenceService.addCompetence(competence);
    }

    /** Récupérer toutes les compétences */
    @GetMapping
    public List<Competence> getAll() {
        return competenceService.getAllCompetences();
    }

    /** Récupérer les compétences d’un utilisateur */
    @GetMapping("/user/{userId}")
    public List<Competence> getByUser(@PathVariable String userId) {
        return competenceService.getCompetencesByUser(userId);
    }

    /** Mettre à jour une compétence */
    @PutMapping("/{id}")
    public Competence update(@PathVariable Long id, @RequestBody Competence competence) {
        return competenceService.updateCompetence(id, competence);
    }

    /** Supprimer une compétence */
    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        competenceService.deleteCompetence(id);
    }
}
