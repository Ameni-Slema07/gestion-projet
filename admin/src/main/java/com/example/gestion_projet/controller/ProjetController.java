package com.example.gestion_projet.controller;

import com.example.gestion_projet.DTO.ProjetDTO;
import com.example.gestion_projet.service.ProjetService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/projets")
public class ProjetController {

    @Autowired
    private ProjetService projetService;

    // 🔹 GET : Liste de tous les projets
    @GetMapping
    public List<ProjetDTO> getAllProjets() {
        return projetService.getAllProjects();
    }

    @GetMapping("/{id}")
    public ProjetDTO getProjetById(@PathVariable Long id) {
        return projetService.getProjectById(id);
    }

    @PostMapping
    public ProjetDTO createProjet(@RequestBody ProjetDTO projetDTO) {
        return projetService.createProject(projetDTO);
    }

    @PutMapping("/{id}")
    public ProjetDTO updateProjet(@PathVariable Long id, @RequestBody ProjetDTO projetDTO) {
        return projetService.updateProject(id, projetDTO);
    }


    // 🔹 DELETE : Supprimer un projet
    @DeleteMapping("/{id}")
    public void deleteProjet(@PathVariable Long id) {
        projetService.deleteProject(id);
    }

    // 🔹 GET : Projets par member
    @GetMapping("/member/{memberId}")
    public List<ProjetDTO> getProjectsByMember(@PathVariable Long memberId) {
        return projetService.getProjectsByMember(memberId);
    }
}
