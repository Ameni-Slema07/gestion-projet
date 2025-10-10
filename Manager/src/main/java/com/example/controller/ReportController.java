package com.example.controller;

import com.example.entities.Member;
import com.example.entities.Project;
import com.example.service.ReportService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reports")
@CrossOrigin(origins = "http://localhost:4200")
public class ReportController {

    private final ReportService reportService;

    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping("/members")
    public List<Member> getMembers() {
        return reportService.getAllMembers();
    }

    @GetMapping("/projects")
    public List<Project> getProjects() {
        return reportService.getAllProjects();
    }

    @GetMapping("/projects/member/{memberId}")
    public List<Project> getProjectsByMember(@PathVariable Long memberId) {
        return reportService.getProjectsByMember(memberId);
    }
}
