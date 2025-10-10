package com.example.gestion_projet.service;

import com.example.gestion_projet.entities.Manager;

import com.example.gestion_projet.entities.Projet;
import com.example.gestion_projet.repository.ManagerRepository;
import com.example.gestion_projet.repository.ProjetRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ManagerService {
    @Autowired

    private final ManagerRepository managerRepo;
    private final ProjetRepository projectRepo;

    public ManagerService(ManagerRepository managerRepo, ProjetRepository projectRepo) {
        this.managerRepo = managerRepo;
        this.projectRepo = projectRepo;
    }

    // ---------------- CRUD Managers ----------------
    @Autowired
    private ManagerRepository managerRepository;

    public List<Manager> getAllManagers() {
        return managerRepository.findAll();
    }

    public List<Manager> getAvailableManagers() {
        return managerRepo.findAll(); // ou ta logique pour filtrer
    }

    public Manager addManager(Manager manager) {
        if (managerRepo.existsByEmail(manager.getEmail())) {
            throw new RuntimeException("Email déjà utilisé !");
        }
        return managerRepo.save(manager);
    }

    public Manager updateManager(Long id, Manager updated) {
        Manager existing = managerRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Manager non trouvé"));
        existing.setNom(updated.getNom());
        existing.setEmail(updated.getEmail());
        existing.setTelephone(updated.getTelephone());
        existing.setDisponibilite(updated.getDisponibilite());
        existing.setAvailable(updated.isAvailable());
        return managerRepo.save(existing);
    }

    public void deleteManager(Long id) {
        managerRepo.deleteById(id);
    }

    // ---------------- Assignation Manager → Projet ----------------
    public void assignManagerToProject(Long managerId, Long projectId) {
        Manager manager = managerRepo.findById(managerId)
                .orElseThrow(() -> new RuntimeException("Manager non trouvé"));

        Projet project = projectRepo.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Projet non trouvé"));

        // Assigner le manager au projet
        project.setChefProjet(manager.getNom()); // adapte selon ton entity Project
        manager.setDisponibilite("Occupé"); // ou manager.setAvailable(false);

        // Sauvegarder les changements
        projectRepo.save(project);
        managerRepo.save(manager);
    }


}
