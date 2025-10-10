package com.example.service;

import com.example.entities.Member;
import com.example.entities.Project;
import com.example.repository.MemberRepository;
import com.example.repository.ProjectRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ReportService {

    private final MemberRepository memberRepo;
    private final ProjectRepository projectRepo;

    public ReportService(MemberRepository memberRepo, ProjectRepository projectRepo) {
        this.memberRepo = memberRepo;
        this.projectRepo = projectRepo;
    }

    public List<Member> getAllMembers() {
        return memberRepo.findAll();
    }

    public List<Project> getAllProjects() {
        return projectRepo.findAll();
    }

    // Filtrer les projets par ID de membre
    public List<Project> getProjectsByMember(Long memberId) {
        return projectRepo.findAll().stream()
                .filter(project -> project.getTeamMembers().stream()
                        .anyMatch(member -> member.getId().equals(memberId)))
                .collect(Collectors.toList());
    }
}
