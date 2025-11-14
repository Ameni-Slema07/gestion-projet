package com.example.controller;

import com.example.Service.ConfigService;

import com.example.entities.Config;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/configs")
public class ConfigController {

    private final ConfigService configService;

    public ConfigController(ConfigService configService) {
        this.configService = configService;
    }

    @GetMapping
    public List<Config> getAllConfigs() {
        return configService.getAllConfigs();
    }

    @PostMapping
    public Config createConfig(@RequestParam String key, @RequestParam String value) {
        return configService.createConfig(key, value);
    }

    @PutMapping("/{id}")
    public Config updateConfig(@PathVariable Long id, @RequestParam String value) {
        return configService.updateConfig(id, value);
    }
}

