package com.example.service;

import com.example.entities.Member;
import com.example.entities.Task;
import com.example.repository.MemberRepository;
import com.example.repository.TaskRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TaskService {

    private final TaskRepository taskRepository;
    private final MemberRepository memberRepository;

    public TaskService(TaskRepository taskRepository, MemberRepository memberRepository) {
        this.taskRepository = taskRepository;
        this.memberRepository = memberRepository;
    }

    // 🔹 Récupérer toutes les tâches
    public List<Task> getAllTasks() {
        return taskRepository.findAll();
    }

    // 🔹 Récupérer une tâche par son ID
    public Task getTaskById(Long id) {
        return taskRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Tâche non trouvée"));
    }

    // 🔹 Créer une tâche
    public Task createTask(Task task) {
        assignMembersToTask(task);
        return taskRepository.save(task);
    }

    // 🔹 Mettre à jour une tâche
    public Task updateTask(Long id, Task taskDetails) {
        Task task = getTaskById(id);
        task.setTitle(taskDetails.getTitle());
        task.setDescription(taskDetails.getDescription());
        task.setStatus(taskDetails.getStatus());
        task.setPriority(taskDetails.getPriority());
        task.setDateDebut(taskDetails.getDateDebut());
        task.setDateFin(taskDetails.getDateFin());
        task.setComment(taskDetails.getComment());
        task.setManagerResponse(taskDetails.getManagerResponse());

        task.setAssignedMemberIds(taskDetails.getAssignedMemberIds());
        assignMembersToTask(task);

        return taskRepository.save(task);
    }

    // 🔹 Supprimer une tâche
    public void deleteTask(Long id) {
        taskRepository.deleteById(id);
    }

    // 🔹 Récupérer les membres par rôle
    public List<Member> getMembersByRole(String role) {
        return memberRepository.findAllByRole(role);
    }

    // 🔹 Méthode pour transformer assignedMemberIds en objets Member
    private void assignMembersToTask(Task task) {
        if (task.getAssignedMemberIds() != null && !task.getAssignedMemberIds().isEmpty()) {
            List<Member> members = memberRepository.findAllById(task.getAssignedMemberIds());
            task.setMembers(members);
        }
    }
}
