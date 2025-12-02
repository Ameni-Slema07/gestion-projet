package com.example.taskservice.Repositories;



import com.example.taskservice.Entities.Task;
import com.example.taskservice.Entities.TaskPriority;
import com.example.taskservice.Entities.TaskStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

/**
 * Repository pour la gestion des tâches.
 * Permet de récupérer les tâches selon projet, utilisateur ou statut.
 */
@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {

    /** Récupérer toutes les tâches d’un projet */
    List<Task> findByProjectId(Long projectId);

    /** Récupérer les tâches assignées à un utilisateur */
    List<Task> findByAssignedUserId(String userId);

    /** Récupérer les tâches selon leur statut */
    List<Task> findByStatus(TaskStatus status);

    /** Récupérer les tâches d’un projet selon priorité */
    List<Task> findByProjectIdAndPriority(Long projectId, TaskPriority priority);

    List<Task> findByProjectIdAndArchivedFalse(Long projectId);
}
