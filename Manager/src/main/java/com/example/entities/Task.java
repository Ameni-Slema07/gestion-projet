package com.example.entities;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.util.List;

@Entity
@Table(name = "tasks")
public class Task {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    private String description;

    @Enumerated(EnumType.STRING)
    private Status status; // TODO, IN_PROGRESS, DONE

    private String priority; // Low, Medium, High

    private LocalDate dateDebut;
    private LocalDate dateFin;

    private String comment;
    private String managerResponse;

    @ElementCollection
    private List<Long> assignedMemberIds; // IDs des membres assignés

    @ManyToMany
    @JoinTable(
            name = "task_members",
            joinColumns = @JoinColumn(name = "task_id"),
            inverseJoinColumns = @JoinColumn(name = "member_id")
    )
    private List<Member> members;

    public enum Status {
        TODO,
        IN_PROGRESS,
        DONE
    }

    // Getters et Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Status getStatus() { return status; }
    public void setStatus(Status status) { this.status = status; }

    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }

    public LocalDate getDateDebut() { return dateDebut; }
    public void setDateDebut(LocalDate dateDebut) { this.dateDebut = dateDebut; }

    public LocalDate getDateFin() { return dateFin; }
    public void setDateFin(LocalDate dateFin) { this.dateFin = dateFin; }

    public String getComment() { return comment; }
    public void setComment(String comment) { this.comment = comment; }

    public String getManagerResponse() { return managerResponse; }
    public void setManagerResponse(String managerResponse) { this.managerResponse = managerResponse; }

    public List<Long> getAssignedMemberIds() { return assignedMemberIds; }
    public void setAssignedMemberIds(List<Long> assignedMemberIds) { this.assignedMemberIds = assignedMemberIds; }

    public List<Member> getMembers() { return members; }
    public void setMembers(List<Member> members) { this.members = members; }
}
