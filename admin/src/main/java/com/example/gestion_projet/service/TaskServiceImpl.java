package com.example.gestion_projet.service;

import com.example.gestion_projet.entities.Projet;
import com.example.gestion_projet.entities.Task;
import com.example.gestion_projet.enums.Statut;
import com.example.gestion_projet.enums.Priority;
import com.example.gestion_projet.repository.ProjetRepository;
import com.example.gestion_projet.repository.TaskRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TaskServiceImpl implements TaskService {

    private final TaskRepository taskRepository;
    private final ProjetRepository projetRepository;

    public TaskServiceImpl(TaskRepository taskRepository, ProjetRepository projetRepository) {
        this.taskRepository = taskRepository;
        this.projetRepository = projetRepository;
    }

    @Override
    public Task createTask(Task task) {
        // Vérifier le projet associé
        if (task.getProjet() != null && task.getProjet().getId() != null) {
            Projet projet = projetRepository.findById(task.getProjet().getId())
                    .orElseThrow(() -> new RuntimeException("Projet non trouvé avec id = " + task.getProjet().getId()));
            task.setProjet(projet);
        } else {
            throw new RuntimeException("Le projet est obligatoire pour créer une tâche");
        }

        // Statut par défaut
        if (task.getStatus() == null) {
            task.setStatus(Statut.A_FAIRE);
        }

        // Priorité par défaut
        if (task.getPriority() == null) {
            task.setPriority(Priority.MOYENNE.name());
        }

        return taskRepository.save(task);
    }

    @Override
    public Task updateTask(Long id, Task taskDetails) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Tâche non trouvée avec id = " + id));

        task.setTitle(taskDetails.getTitle());
        task.setDescription(taskDetails.getDescription());
        task.setStatus(taskDetails.getStatus());
        task.setPriority(taskDetails.getPriority());
        task.setDateDebut(taskDetails.getDateDebut());
        task.setDateFin(taskDetails.getDateFin());
        task.setAssignedUserId(taskDetails.getAssignedUserId());

        if (taskDetails.getProjet() != null && taskDetails.getProjet().getId() != null) {
            Projet projet = projetRepository.findById(taskDetails.getProjet().getId())
                    .orElseThrow(() -> new RuntimeException("Projet non trouvé avec id = " + taskDetails.getProjet().getId()));
            task.setProjet(projet);
        }

        return taskRepository.save(task);
    }

    @Override
    public void deleteTask(Long id) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Tâche non trouvée avec id = " + id));
        taskRepository.delete(task);
    }

    @Override
    public Task getTaskById(Long id) {
        return taskRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Tâche non trouvée avec id = " + id));
    }

    @Override
    public List<Task> getAllTasks() {
        return taskRepository.findAll();
    }
}
