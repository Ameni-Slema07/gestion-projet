package com.example.gestion_projet.repository;


import com.example.gestion_projet.entities.Manager;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ManagerRepository extends JpaRepository<Manager, Long> {
    boolean existsByEmail(String email);
    List<Manager> findByAvailableTrue();
}
