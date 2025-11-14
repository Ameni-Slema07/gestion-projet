package com.example.taskservice.Services;

import com.example.taskservice.DTO.ProjectClient;
import com.example.taskservice.DTO.ProjectDTO;
import com.example.taskservice.Entities.Task;
import com.example.taskservice.Entities.TaskStatus;
import com.example.taskservice.Repositories.TaskRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class TaskService {
    private final TaskRepository repo;
    private final ProjectClient projectClient;

    public Task create(Task t, String requesterId) {
        ProjectDTO p = projectClient.getProject(t.getProjectId());
        if (p == null) throw new IllegalStateException("Projet introuvable");

        // manager requis pour créer
        if (!Objects.equals(p.getManagerId(), requesterId)) throw new SecurityException("Manager requis");

        // si assigné, vérifier que l'utilisateur est membre
        if (t.getAssignedUserId() != null) {
            List<String> members = safeMembers(t.getProjectId());
            if (!members.contains(t.getAssignedUserId())) throw new SecurityException("Affectation hors projet");
        }

        t.setCreatedAt(LocalDateTime.now());
        t.setStatus(t.getStatus() == null ? TaskStatus.TO_DO : t.getStatus());
        return repo.save(t);
    }

    public List<Task> byProject(Long projectId, String requesterId) {
        boolean mgr = projectClient.isManager(projectId, requesterId);
        boolean mem = projectClient.isMember(projectId, requesterId);
        if (!mgr && !mem) throw new SecurityException("Accès refusé");

        List<Task> all = repo.findByProjectId(projectId);
        return mgr ? all : all.stream()
                .filter(t -> Objects.equals(requesterId, t.getAssignedUserId()))
                .toList();
    }

    public Task update(Long id, Task in, String requesterId) {
        Task t = byId(id);
        boolean mgr = projectClient.isManager(t.getProjectId(), requesterId);
        if (!mgr) throw new SecurityException("Manager requis");

        // si réaffectation, vérifier membre
        if (in.getAssignedUserId() != null) {
            List<String> members = safeMembers(t.getProjectId());
            if (!members.contains(in.getAssignedUserId())) throw new SecurityException("Affectation hors projet");
        }

        t.setTitle(in.getTitle());
        t.setDescription(in.getDescription());
        t.setDueDate(in.getDueDate());
        t.setPriority(in.getPriority());
        t.setStatus(in.getStatus());
        t.setAssignedUserId(in.getAssignedUserId());
        t.setArchived(in.isArchived());
        t.setDuration(in.getDuration());
        return repo.save(t);
    }

    public void delete(Long id, String requesterId) {
        Task t = byId(id);
        boolean mgr = projectClient.isManager(t.getProjectId(), requesterId);
        if (!mgr) throw new SecurityException("Manager requis");
        repo.deleteById(id);
    }

    public Task changeStatus(Long id, TaskStatus status, String requesterId) {
        Task t = byId(id);
        boolean mgr = projectClient.isManager(t.getProjectId(), requesterId);
        if (mgr) { t.setStatus(status); return repo.save(t); }

        boolean mem = projectClient.isMember(t.getProjectId(), requesterId);
        if (!mem) throw new SecurityException("Accès refusé");
        if (!Objects.equals(requesterId, t.getAssignedUserId())) throw new SecurityException("Seulement vos tâches");

        t.setStatus(status);
        return repo.save(t);
    }

    private Task byId(Long id) {
        return repo.findById(id).orElseThrow(() -> new EntityNotFoundException("Tâche " + id + " introuvable"));
    }

    private List<String> safeMembers(Long projectId){
        List<String> m = projectClient.getProjectMembers(projectId);
        return m == null ? Collections.emptyList() : m;
    }

    public List<Task> getAllTasksByProject(Long projectId) {
        return repo.findByProjectId(projectId);
    }
}

