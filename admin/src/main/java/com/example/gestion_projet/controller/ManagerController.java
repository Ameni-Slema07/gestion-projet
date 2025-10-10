package com.example.gestion_projet.controller;

import com.example.gestion_projet.entities.Manager;
import com.example.gestion_projet.service.ManagerService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@CrossOrigin(origins = "http://localhost:4200")
@RestController
@RequestMapping("/api/managers")
public class ManagerController {

    private final ManagerService service;

    public ManagerController(ManagerService service) {
        this.service = service;
    }
    @Autowired
    private ManagerService managerService;

    @GetMapping
    public List<Manager> getAllManagers() {
        return managerService.getAllManagers();
    }
    // 🔹 Obtenir tous les managers


    // 🔹 Obtenir uniquement les managers disponibles
    @GetMapping("/available")
    public List<Manager> getAvailableManagers() {
        return managerService.getAvailableManagers(); // <-- il faut que cette méthode existe
    }

    // 🔹 Ajouter un manager
    @PostMapping
    public Manager addManager(@RequestBody Manager manager) {
        return managerService.addManager(manager);
    }

    // 🔹 Mettre à jour un manager
    @PutMapping("/{id}")
    public Manager updateManager(@PathVariable Long id, @RequestBody Manager manager) {
        return managerService.updateManager(id, manager);
    }

    // 🔹 Supprimer un manager
    @DeleteMapping("/{id}")
    public void deleteManager(@PathVariable Long id) {
        managerService.deleteManager(id);
    }

    // 🔹 Affecter un manager à un projet (optionnel si backend le gère)
    @PostMapping("/assign/{managerId}/{projectId}")
    public void assignManagerToProject(@PathVariable Long managerId, @PathVariable Long projectId) {
        managerService.assignManagerToProject(managerId, projectId);
    }
}
