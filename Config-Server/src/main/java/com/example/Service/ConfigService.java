package com.example.Service;

import com.example.entities.Config;
import org.springframework.stereotype.Service;
import com.example.repository.ConfigRepository;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ConfigService {

    private final ConfigRepository configRepository;

    public ConfigService(ConfigRepository configRepository) {
        this.configRepository = configRepository;
    }

    public List<Config> getAllConfigs() {
        return configRepository.findAll();
    }

    public Config createConfig(String key, String value) {
        Config config = new Config();
        config.setKeyName(key);
        config.setValue(value);
        config.setCreatedAt(LocalDateTime.now());
        return configRepository.save(config);
    }

    public Config updateConfig(Long id, String value) {
        Config config = configRepository.findById(id).orElseThrow();
        config.setValue(value);
        return configRepository.save(config);
    }
}
