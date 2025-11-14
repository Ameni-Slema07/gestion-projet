package com.example.projectservice.Services;


import com.example.projectservice.Entities.*;
import com.example.projectservice.Repositories.*;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service @RequiredArgsConstructor
public class ProjectService {
    private final ProjectRepository projectRepo;
    private final ProjectTeamRepository teamRepo;

    private Project mustProject(Long id){
        return projectRepo.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Projet "+id+" introuvable"));
    }
    private ProjectTeam mustTeam(Long id){
        return teamRepo.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Equipe "+id+" introuvable"));
    }

    // ===== Projets =====
    public Project create(Project p) {
        p.setCreatedAt(LocalDate.now());
        // rien à faire ici pour members: gérés dans les équipes
        return projectRepo.save(p);
    }
    public Project byId(Long id){ return mustProject(id); }
    public List<Project> byManager(String managerId){ return projectRepo.findByManagerId(managerId); }
    public List<Project> byMember(String memberId){ return projectRepo.findByAnyTeamMember(memberId); }
    public List<Project> byStatus(ProjectStatus s){ return projectRepo.findByStatus(s); }

    public Project update(Long id, Project in, String requester){
        Project p = mustProject(id);
        if (!Objects.equals(p.getManagerId(), requester)) throw new SecurityException("Manager requis");
        p.setName(in.getName());
        p.setDescription(in.getDescription());
        p.setDeadline(in.getDeadline());
        p.setStatus(in.getStatus());
        return projectRepo.save(p);
    }
    public void delete(Long id, String requester){
        Project p = mustProject(id);
        if (!Objects.equals(p.getManagerId(), requester)) throw new SecurityException("Manager requis");
        projectRepo.deleteById(id);
    }

    // ===== Equipes =====
    public ProjectTeam addTeam(Long projectId, String name, String requester){
        Project p = mustProject(projectId);
        if (!Objects.equals(p.getManagerId(), requester)) throw new SecurityException("Manager requis");
        ProjectTeam t = ProjectTeam.builder().name(name).project(p).build();
        p.getTeams().add(t);
        projectRepo.save(p); // cascade crée l’équipe
        return t;
    }

    public ProjectTeam renameTeam(Long teamId, String name, String requester){
        ProjectTeam t = mustTeam(teamId);
        if (!Objects.equals(t.getProject().getManagerId(), requester)) throw new SecurityException("Manager requis");
        t.setName(name);
        return teamRepo.save(t);
    }

    public void deleteTeam(Long teamId, String requester){
        ProjectTeam t = mustTeam(teamId);
        if (!Objects.equals(t.getProject().getManagerId(), requester)) throw new SecurityException("Manager requis");
        teamRepo.delete(t);
    }

    public ProjectTeam addMemberToTeam(Long teamId, String memberId, String requester){
        ProjectTeam t = mustTeam(teamId);
        if (!Objects.equals(t.getProject().getManagerId(), requester)) throw new SecurityException("Manager requis");
        if (!t.getMemberIds().contains(memberId)) t.getMemberIds().add(memberId);
        return teamRepo.save(t);
    }

    public ProjectTeam removeMemberFromTeam(Long teamId, String memberId, String requester){
        ProjectTeam t = mustTeam(teamId);
        if (!Objects.equals(t.getProject().getManagerId(), requester)) throw new SecurityException("Manager requis");
        t.getMemberIds().remove(memberId);
        return teamRepo.save(t);
    }

    /** Tous les membres uniques d’un projet (agrégé sur toutes les équipes) */
    public List<String> allMembersOfProject(Long projectId){
        Project p = mustProject(projectId);
        return p.getTeams().stream()
                .flatMap(team -> team.getMemberIds().stream())
                .distinct()
                .collect(Collectors.toList());
    }
    public List<Project> getAllProjectsWithTeams() {
        return projectRepo.findAllWithTeams();
    }
}
