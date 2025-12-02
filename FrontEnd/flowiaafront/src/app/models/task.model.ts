import { TaskPriority } from "./task-priority.model";
import { TaskStatus } from "./task-status.model";

export interface Task {
  id?: number;
  title: string;
  description?: string;
  projectId: number;
  assignedUserId?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  createdAt?: string;
  dueDate?: string;
  archived?: boolean;
    duration?: number; 
}