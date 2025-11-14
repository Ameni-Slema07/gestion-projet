package com.example;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.cloud.openfeign.EnableFeignClients;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication(scanBasePackages = {
        "com.example",   // ton module Member
        "com.example.gestion_projet"     // module Admin pour accéder aux entités et services
})
@EntityScan(basePackages = {
        "com.example.gestion_projet.entities",  // entités du module Admin
        "com.example.entities"  // entités locales du module Member si nécessaire
})
@EnableJpaRepositories(basePackages = {
        "com.example.gestion_projet.repository",  // repositories du module Admin

})
@EnableFeignClients(basePackages = {

        "com.example.gestion_projet.Feign"    // Feign clients du module Admin si nécessaire
})
public class ApplicationMember {

    public static void main(String[] args) {
        SpringApplication.run(ApplicationMember.class, args);
        System.out.println("=== Member Service démarré sur le port 8085 ===");
    }
}
