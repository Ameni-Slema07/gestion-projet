package com.example.taskservice.DTO;


import lombok.Data;

import java.util.Collections;
import java.util.List;

@Data
public class ProjectDTO {
    private Long id;
    private String managerId;
    private List<String> memberIds; // agrégé sur toutes les équipes
    // getters/setters
}
