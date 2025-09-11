package com.example.Controller;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/manager")
@PreAuthorize("hasRole('MANAGER')")
@CrossOrigin(origins = "*")
public class ManagerController {

    @GetMapping
    @PreAuthorize("hasAuthority('management:read')")
    public String get() {
        return "GET:: manager controller";
    }

    @PostMapping
    @PreAuthorize("hasAuthority('management:create')")
    public String post() {
        return "POST:: manager controller";
    }

    @PutMapping
    @PreAuthorize("hasAuthority('management:update')")
    public String put() {
        return "PUT:: manager controller";
    }

    @DeleteMapping
    @PreAuthorize("hasAuthority('management:delete')")
    public String delete() {
        return "DELETE:: manager controller";
    }
}
