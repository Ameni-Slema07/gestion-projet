package com.example.gestion_projet.Feign;


import com.example.gestion_projet.DTO.UserDTO;
import com.example.gestion_projet.DTO.ProjetDTO;
import com.example.gestion_projet.DTO.TaskDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Feign Client central pour gérer Users, Projects et Tasks
 */
@FeignClient(name = "project-service") // Nom du microservice "project-service"
public interface ProjetFeignClient {

    // ----------- USERS ----------------
    @GetMapping("/api/v1/users")
    List<UserDTO> getAllUsers();

    @GetMapping("/api/v1/users/{id}")
    UserDTO getUserById(@PathVariable Long id);

    @PostMapping("/api/v1/users")
    UserDTO createUser(@RequestBody UserDTO userDTO);

    @PutMapping("/api/v1/users/{id}")
    UserDTO updateUser(@PathVariable Long id, @RequestBody UserDTO userDTO);

    @DeleteMapping("/api/v1/users/{id}")
    void deleteUser(@PathVariable Long id);

    // ----------- PROJECTS ----------------
    @GetMapping("/api/v1/projects")
    List<ProjetDTO> getAllProjets();

    @GetMapping("/api/v1/projects/{id}")
    ProjetDTO getProjetById(@PathVariable Long id);

    @PostMapping("/api/v1/projects")
    ProjetDTO createProjet(@RequestBody ProjetDTO projectDTO);

    @PutMapping("/api/v1/projets/{id}")
    ProjetDTO updateProjet(@PathVariable Long id, @RequestBody ProjetDTO projetDTO);

    @DeleteMapping("/api/v1/projects/{id}")
    void deleteProject(@PathVariable Long id);

    // ----------- TASKS ----------------
    @GetMapping("/api/v1/tasks")
    List<TaskDTO> getAllTasks();

    @GetMapping("/api/v1/tasks/{id}")
    TaskDTO getTaskById(@PathVariable Long id);

    @PostMapping("/api/v1/tasks")
    TaskDTO createTask(@RequestBody TaskDTO taskDTO);

    @PutMapping("/api/v1/tasks/{id}")
    TaskDTO updateTask(@PathVariable Long id, @RequestBody TaskDTO taskDTO);

    @DeleteMapping("/api/v1/tasks/{id}")
    void deleteTask(@PathVariable Long id);
}
