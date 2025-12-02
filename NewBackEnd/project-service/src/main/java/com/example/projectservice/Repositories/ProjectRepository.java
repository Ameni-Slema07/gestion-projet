package com.example.projectservice.Repositories;



import com.example.projectservice.Entities.Project;
import com.example.projectservice.Entities.ProjectStatus;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ProjectRepository extends JpaRepository<Project, Long> {
    List<Project> findByManagerId(String managerId);
    List<Project> findByStatus(ProjectStatus status);

    /** Projets où l'utilisateur est membre d'au moins une équipe */
    @Query("""
           select distinct p from Project p
             join p.teams t
            where :memberId in elements(t.memberIds)
           """)
    List<Project> findByAnyTeamMember(@Param("memberId") String memberId);

    // Ajouter cette méthode dans l'interface ProjectRepository
    @Query("SELECT DISTINCT p FROM Project p LEFT JOIN FETCH p.teams")
    List<Project> findAllWithTeams();
}


