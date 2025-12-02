package com.example.projectservice.Entities;



import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import java.util.ArrayList;
import java.util.List;

@Entity @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@Table(name = "project_teams")
public class ProjectTeam {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 80)
    private String name;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id", nullable = false)
    @JsonIgnore
    private Project project;

    /** IDs des membres (UUID string) */
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "project_team_members", joinColumns = @JoinColumn(name = "team_id"))
    @Column(name = "member_id", length = 64)
    @Builder.Default
    private List<String> memberIds = new ArrayList<>();
}
