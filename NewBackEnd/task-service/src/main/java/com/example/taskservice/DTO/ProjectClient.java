package com.example.taskservice.DTO;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;

// task-service
@FeignClient(name = "project-service")
public interface ProjectClient {
    @GetMapping("/projects/{id}") ProjectDTO getProject(@PathVariable Long id);
    @GetMapping("/projects/{id}/exists") boolean projectExists(@PathVariable Long id);
    @GetMapping("/projects/{id}/members") List<String> getProjectMembers(@PathVariable Long id);
    @GetMapping("/projects/{id}/isManager/{userId}") boolean isManager(@PathVariable Long id, @PathVariable String userId);
    @GetMapping("/projects/{id}/isMember/{userId}") boolean isMember(@PathVariable Long id, @PathVariable String userId);
}
