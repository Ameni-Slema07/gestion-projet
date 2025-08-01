package com.example.service;

import com.example.entities.Projet;
import java.util.List;

public interface ProjetService {

    List<Projet> getAllProjets();

    Projet getProjetById(Long id);

    Projet createProjet(Projet projet);

    Projet updateProjet(Long id, Projet projetDetails);

    void deleteProjet(Long id);
}
