package com.example.gestion_projet.service;

import com.example.gestion_projet.DTO.TaskDTO;
import com.example.gestion_projet.entities.Task;
import com.example.gestion_projet.entities.Projet;
import com.example.gestion_projet.entities.User;
import com.example.gestion_projet.enums.Priority;
import com.example.gestion_projet.repository.TaskRepository;
import com.example.gestion_projet.repository.ProjetRepository;
import com.example.gestion_projet.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class TaskServiceImpl implements TaskService {

    @Autowired
    private TaskRepository taskRepository;

    @Autowired
    private ProjetRepository projetRepository;

    @Autowired
    private UserRepository userRepository;

    // Convertir Task -> TaskDTO
    private TaskDTO convertToDTO(Task task) {
        TaskDTO dto = new TaskDTO();
        dto.setId(task.getId());
        dto.setTitre(task.getTitre());
        dto.setDescription(task.getDescription());
        dto.setDateDebut(task.getDateDebut());
        dto.setDateFin(task.getDateFin());
        dto.setStatut(task.getStatut());
        dto.setPriority(task.getPriority() != null ? task.getPriority().name() : null);
        dto.setProjetId(task.getProjet() != null ? task.getProjet().getId() : null);
        dto.setUserId(task.getUtilisateur() != null ? task.getUtilisateur().getId() : null);
        return dto;
    }

    // Mettre à jour Task depuis TaskDTO
    private void updateTaskFromDTO(Task task, TaskDTO dto) {
        task.setTitre(dto.getTitre());
        task.setDescription(dto.getDescription());
        task.setDateDebut(dto.getDateDebut());
        task.setDateFin(dto.getDateFin());
        task.setStatut(dto.getStatut());

        // Mapper la priorité
        if (dto.getPriority() != null) {
            task.setPriority(Priority.valueOf(dto.getPriority()));
        }

        // Récupérer le projet
        if (dto.getProjetId() != null) {
            Projet projet = projetRepository.findById(dto.getProjetId())
                    .orElseThrow(() -> new RuntimeException("Projet non trouvé"));
            task.setProjet(projet);
        }

        // Récupérer l'utilisateur
        if (dto.getUserId() != null) {
            User user = userRepository.findById(dto.getUserId())
                    .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
            task.setUtilisateur(user);
        }
    }

    @Override
    public TaskDTO createTask(TaskDTO dto) {
        Task task = new Task();
        updateTaskFromDTO(task, dto);
        task = taskRepository.save(task);
        return convertToDTO(task);
    }

    @Override
    public TaskDTO updateTask(Long id, TaskDTO dto) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Task non trouvé"));
        updateTaskFromDTO(task, dto);
        task = taskRepository.save(task);
        return convertToDTO(task);
    }

    @Override
    public TaskDTO getTaskById(Long id) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Task non trouvé"));
        return convertToDTO(task);
    }

    @Override
    public List<TaskDTO> getAllTasks() {
        return taskRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public void deleteTask(Long id) {
        taskRepository.deleteById(id);
    }
}
