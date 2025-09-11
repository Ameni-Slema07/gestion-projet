package com.example.gestion_projet.service;

import com.example.gestion_projet.DTO.ProjetDTO;

import java.util.List;

public interface ProjetService {
    ProjetDTO getProjetById(Long id);
    List<ProjetDTO> getAllProjets();
    ProjetDTO createProjet(ProjetDTO dto);
    ProjetDTO updateProjet(Long id, ProjetDTO dto);
    void deleteProjet(Long id);
}
