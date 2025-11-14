package com.example.gestion_projet.service;

import com.example.gestion_projet.DTO.ProjetDTO;
import com.example.gestion_projet.entities.Projet;
import com.example.gestion_projet.repository.ProjetRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ProjetServiceImpl implements ProjetService {

    private final ProjetRepository projetRepository;

    public ProjetServiceImpl(ProjetRepository projetRepository) {
        this.projetRepository = projetRepository;
    }

    // 🔹 Convertir Projet → ProjetDTO
    private ProjetDTO toDTO(Projet projet) {
        return ProjetDTO.builder()
                .id(projet.getId())
                .nom(projet.getNom())
                .description(projet.getDescription())

                .client(projet.getClient())
                .chefProjet(projet.getChefProjet())
                .dateDebut(projet.getDateDebut())
                .dateFin(projet.getDateFin())
                .build();
    }

    // 🔹 Convertir ProjetDTO → Projet
    private Projet toEntity(ProjetDTO dto) {
        Projet projet = new Projet();
        projet.setDescription(dto.getDescription());

        projet.setClient(dto.getClient());
        projet.setChefProjet(dto.getChefProjet());
        projet.setDateDebut(dto.getDateDebut());
        projet.setDateFin(dto.getDateFin());
        return projet;
    }

    @Override
    public List<ProjetDTO> getAllProjects() {
        return projetRepository.findAll()
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public ProjetDTO getProjectById(Long id) {
        return projetRepository.findById(id)
                .map(this::toDTO)
                .orElse(null);
    }

    @Override
    public ProjetDTO createProject(ProjetDTO projetDTO) {
        Projet saved = projetRepository.save(toEntity(projetDTO));
        return toDTO(saved);
    }

    @Override
    public ProjetDTO updateProject(Long id, ProjetDTO projetDTO) {
        return projetRepository.findById(id)
                .map(existing -> {
                    existing.setNom(projetDTO.getNom());
                    existing.setDescription(projetDTO.getDescription());

                    existing.setClient(projetDTO.getClient());
                    existing.setChefProjet(projetDTO.getChefProjet());
                    existing.setDateDebut(projetDTO.getDateDebut());
                    existing.setDateFin(projetDTO.getDateFin());
                    Projet updated = projetRepository.save(existing);
                    return toDTO(updated);
                }).orElse(null);
    }

    @Override
    public void deleteProject(Long id) {
        projetRepository.deleteById(id);
    }

    @Override
    public List<ProjetDTO> getProjectsByMember(Long memberId) {
        return projetRepository.findByMembers_Id(memberId)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }
}
