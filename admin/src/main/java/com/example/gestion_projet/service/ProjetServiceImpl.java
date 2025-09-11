package com.example.gestion_projet.service;

import com.example.gestion_projet.DTO.ProjetDTO;
import com.example.gestion_projet.entities.Projet;
import com.example.gestion_projet.repository.ProjetRepository;
import com.example.gestion_projet.service.ProjetService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ProjetServiceImpl implements ProjetService {

    @Autowired
    private ProjetRepository projetRepository;

    private ProjetDTO convertToDTO(Projet projet) {
        return new ProjetDTO(
                projet.getId(),
                projet.getNom(),
                projet.getDescription(),
                projet.getStatut(),
                projet.getClient(),
                projet.getChefProjet(),
                projet.getDateDebut(),
                projet.getDateFin()
        );
    }

    private void updateProjetFromDTO(Projet projet, ProjetDTO dto) {
        projet.setNom(dto.getNom());
        projet.setDescription(dto.getDescription());
        projet.setStatut(dto.getStatut());
        projet.setClient(dto.getClient());
        projet.setChefProjet(dto.getChefProjet());
        projet.setDateDebut(dto.getDateDebut());
        projet.setDateFin(dto.getDateFin());
    }

    @Override
    public ProjetDTO getProjetById(Long id) {
        Projet projet = projetRepository.findById(id).orElseThrow(() -> new RuntimeException("Projet non trouvé"));
        return convertToDTO(projet);
    }

    @Override
    public List<ProjetDTO> getAllProjets() {
        return projetRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public ProjetDTO createProjet(ProjetDTO dto) {
        Projet projet = new Projet();
        updateProjetFromDTO(projet, dto);
        projet = projetRepository.save(projet);
        return convertToDTO(projet);
    }

    @Override
    public ProjetDTO updateProjet(Long id, ProjetDTO dto) {
        Projet projet = projetRepository.findById(id).orElseThrow(() -> new RuntimeException("Projet non trouvé"));
        updateProjetFromDTO(projet, dto);
        projet = projetRepository.save(projet);
        return convertToDTO(projet);
    }

    @Override
    public void deleteProjet(Long id) {
        projetRepository.deleteById(id);
    }
}
