package com.example.gestion_projet.controller;

import com.example.gestion_projet.DTO.ProjetDTO;
import com.example.gestion_projet.service.ProjetService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/admin/projets")
public class ProjetController {

    @Autowired
    private ProjetService projetService;

    // 🔹 Récupérer tous les projets
    @GetMapping
    public ResponseEntity<List<ProjetDTO>> getAllProjets() {
        return ResponseEntity.ok(projetService.getAllProjets());
    }

    // 🔹 Récupérer un projet par ID
    @GetMapping("/{projetId}")
    public ResponseEntity<ProjetDTO> getProjetById(@PathVariable Long projetId) {
        ProjetDTO projet = projetService.getProjetById(projetId);
        return ResponseEntity.ok(projet);
    }

    // 🔹 Créer un nouveau projet
    @PostMapping
    public ResponseEntity<ProjetDTO> createProjet(@RequestBody ProjetDTO projetDTO) {
        ProjetDTO savedProjet = projetService.createProjet(projetDTO);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedProjet);
    }
    // 🔹 Mettre à jour un projet
    @PutMapping("/{projetId}")
    public ResponseEntity<ProjetDTO> updateProjet(@PathVariable Long projetId, @RequestBody ProjetDTO projetDTO) {
        ProjetDTO updatedProjet = projetService.updateProjet(projetId, projetDTO);
        return ResponseEntity.ok(updatedProjet);
    }

    // 🔹 Supprimer un projet
    @DeleteMapping("/{projetId}")
    public ResponseEntity<Void> deleteProjet(@PathVariable Long projetId) {
        projetService.deleteProjet(projetId);
        return ResponseEntity.noContent().build();
    }
}
