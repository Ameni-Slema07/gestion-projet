import { ProjectStatus } from "./project-status.model";
import { Team } from "./team.model";

export interface Project {
  id?: string;
  name: string;
  description?: string;
  managerId: string;
  createdAt?: string;
  deadline?: string;
  status?: ProjectStatus;
  memberIds?: string[];   // membres affectés directement au projet
  teams?: Team[];         // équipes du projet
}
