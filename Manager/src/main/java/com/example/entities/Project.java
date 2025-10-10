package com.example.entities;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.util.List;

@Entity
public class Project {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String description;
    private String client;
    private String status;
    private LocalDate deadline;

    @ManyToMany
    private List<Member> teamMembers; // suppose que tu as une entité Member

    // Constructeurs
    public Project() {}

    public Project(String name, String description, String client, String status, LocalDate deadline, List<Member> teamMembers) {
        this.name = name;
        this.description = description;
        this.client = client;
        this.status = status;
        this.deadline = deadline;
        this.teamMembers = teamMembers;
    }

    // Getters et Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getClient() { return client; }
    public void setClient(String client) { this.client = client; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public LocalDate getDeadline() { return deadline; }
    public void setDeadline(LocalDate deadline) { this.deadline = deadline; }

    public List<Member> getTeamMembers() { return teamMembers; }
    public void setTeamMembers(List<Member> teamMembers) { this.teamMembers = teamMembers; }
}
