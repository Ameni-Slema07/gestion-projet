// src/app/models/competence.model.ts
export interface Competence {
  id?: number;
  name: string;               // ex: "Spring Boot"
  domain: string;             // ex: "Backend", "Frontend", "IA"
  level: string;              // ex: "Beginner", "Intermediate", "Expert"
  yearsOfExperience: number;
  description?: string;
  addedAt?: string;           // LocalDate
  userId: string;             // ID du user (référence logique)
}
