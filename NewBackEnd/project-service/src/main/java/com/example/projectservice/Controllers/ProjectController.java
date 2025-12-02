package com.example.projectservice.Controllers;


import com.example.projectservice.Entities.*;
import com.example.projectservice.Services.ProjectService;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController @RequestMapping("/projects") @RequiredArgsConstructor
public class ProjectController {
    private final ProjectService svc;
    private static final Logger logger = LoggerFactory.getLogger(ProjectController.class);

    // ===== Projets =====
    @PostMapping public Project create(@RequestBody @Validated Project p){ return svc.create(p); }
    @GetMapping("/{id}") public Project get(@PathVariable Long id){ return svc.byId(id); }
    @GetMapping("/manager/{managerId}") public List<Project> byManager(@PathVariable String managerId){ return svc.byManager(managerId); }
    @GetMapping("/member/{memberId}")  public List<Project> byMember(@PathVariable String memberId){ return svc.byMember(memberId); }
    @GetMapping("/status/{status}")    public List<Project> byStatus(@PathVariable ProjectStatus status){ return svc.byStatus(status); }

    @PutMapping("/{id}") public Project update(@PathVariable Long id, @RequestBody Project in, @RequestParam String requesterId){
        return svc.update(id,in,requesterId);
    }
    @DeleteMapping("/{id}") public void delete(@PathVariable Long id, @RequestParam String requesterId){ svc.delete(id,requesterId); }

    // ===== Equipes =====
    @PostMapping("/{projectId}/teams")
    public ProjectTeam addTeam(@PathVariable Long projectId, @RequestParam String name, @RequestParam String requesterId){
        ProjectTeam team = svc.addTeam(projectId, name, requesterId);
        logger.info("Team created: {}", team);
        return team;
    }

    @PutMapping("/teams/{teamId}")
    public ProjectTeam renameTeam(@PathVariable Long teamId, @RequestParam String name, @RequestParam String requesterId){
        return svc.renameTeam(teamId, name, requesterId);
    }

    @DeleteMapping("/teams/{teamId}")
    public void deleteTeam(@PathVariable Long teamId, @RequestParam String requesterId){
        svc.deleteTeam(teamId, requesterId);
    }

    @PostMapping("/teams/{teamId}/members")
    public ProjectTeam addMember(@PathVariable Long teamId, @RequestParam String memberId, @RequestParam String requesterId){
        return svc.addMemberToTeam(teamId, memberId, requesterId);
    }

    @DeleteMapping("/teams/{teamId}/members")
    public ProjectTeam removeMember(@PathVariable Long teamId, @RequestParam String memberId, @RequestParam String requesterId){
        return svc.removeMemberFromTeam(teamId, memberId, requesterId);
    }

    // utilitaires
    @GetMapping("/{id}/exists") public boolean exists(@PathVariable Long id){ try{ svc.byId(id); return true; } catch(Exception e){ return false; } }
    @GetMapping("/{id}/members") public List<String> members(@PathVariable Long id){ return svc.allMembersOfProject(id); }



    // ProjectController.java
    @GetMapping("/{id}/isManager/{userId}")
    public boolean isManager(@PathVariable Long id, @PathVariable String userId) {
        return userId != null && userId.equals(svc.byId(id).getManagerId());
    }

    @GetMapping("/{id}/isMember/{userId}")
    public boolean isMember(@PathVariable Long id, @PathVariable String userId) {
        return svc.allMembersOfProject(id).contains(userId);
    }
    // Ajouter cet endpoint dans la classe ProjectController
    @GetMapping
    public List<Project> getAllProjects() {
        return svc.getAllProjectsWithTeams();
    }

}
