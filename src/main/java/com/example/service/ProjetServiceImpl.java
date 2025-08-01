package com.example.service;

import com.example.entities.Projet;
import com.example.repository.ProjetRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ProjetServiceImpl implements ProjetService {

    @Autowired
    private ProjetRepository projetRepository;

    @Override
    public List<Projet> getAllProjets() {
        return projetRepository.findAll();
    }

    @Override
    public Projet getProjetById(Long id) {
        return projetRepository.findById(id).orElse(null);
    }

    @Override
    public Projet createProjet(Projet projet) {
        return projetRepository.save(projet);
    }

    @Override
    public Projet updateProjet(Long id, Projet projetDetails) {
        Projet projet = projetRepository.findById(id).orElse(null);
        if (projet != null) {
            projet.setNom(projetDetails.getNom());
            projet.setDescription(projetDetails.getDescription());
            return projetRepository.save(projet);
        }
        return null;
    }

    @Override
    public void deleteProjet(Long id) {
        projetRepository.deleteById(id);
    }
}
