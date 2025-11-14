package com.example.gestion_projet.service;

import com.example.gestion_projet.DTO.ProjetDTO;

import java.util.List;

public interface ProjetService {

    List<ProjetDTO> getAllProjects();

    ProjetDTO getProjectById(Long id);

    ProjetDTO createProject(ProjetDTO projetDTO);

    ProjetDTO updateProject(Long id, ProjetDTO projetDTO);

    void deleteProject(Long id);

    List<ProjetDTO> getProjectsByMember(Long memberId);
}
