package com.example.gestion_projet.repository;

import com.example.gestion_projet.entities.User;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {
}

