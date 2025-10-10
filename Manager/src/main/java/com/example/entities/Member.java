package com.example.entities;

import jakarta.persistence.*;

@Entity
public class Member {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String email;
    private String role;

    private String team;   // Ajouté
    private String status; // Ajouté

    // Constructeurs
    public Member() {}

    public Member(String name, String email, String role, String team, String status) {
        this.name = name;
        this.email = email;
        this.role = role;
        this.team = team;
        this.status = status;
    }

    // Getters et Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public String getTeam() {      // Getter pour team
        return team;
    }

    public void setTeam(String team) { // Setter pour team
        this.team = team;
    }

    public String getStatus() {       // Getter pour status
        return status;
    }

    public void setStatus(String status) { // Setter pour status
        this.status = status;
    }
}
