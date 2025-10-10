package com.example.gestion_projet.repository;


import com.example.gestion_projet.entities.Projet;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProjetRepository extends JpaRepository<Projet, Long> {

    // Cette méthode fonctionne maintenant grâce à la relation "members"
    List<Projet> findByMembers_Id(Long memberId);
}
