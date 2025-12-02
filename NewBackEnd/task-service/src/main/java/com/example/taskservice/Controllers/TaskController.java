package com.example.taskservice.Controllers;

import com.example.taskservice.Entities.Task;
import com.example.taskservice.Entities.TaskStatus;
import com.example.taskservice.Services.TaskService;
import lombok.RequiredArgsConstructor;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController @RequestMapping("/tasks") @RequiredArgsConstructor
public class TaskController {
    private final TaskService svc;

    @PostMapping
    public Task create(@RequestBody @Validated Task t, @RequestParam String requesterId){
        return svc.create(t, requesterId);
    }

    @GetMapping("/project/{projectId}")
    public List<Task> byProject(@PathVariable Long projectId, @RequestParam String requesterId){
        return svc.byProject(projectId, requesterId);
    }

    @PutMapping("/{id}")
    public Task update(@PathVariable Long id, @RequestBody Task in, @RequestParam String requesterId){
        return svc.update(id, in, requesterId);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id, @RequestParam String requesterId){
        svc.delete(id, requesterId);
    }

    @PutMapping("/{id}/status")
    public Task changeStatus(@PathVariable Long id, @RequestParam TaskStatus status, @RequestParam String requesterId){
        return svc.changeStatus(id, status, requesterId);
    }

    @GetMapping("/internal/project/{projectId}")
    public List<Task> getAllTasksByProject(@PathVariable Long projectId) {
        return svc.getAllTasksByProject(projectId);
    }
}
