import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DragDropModule, CdkDragDrop } from '@angular/cdk/drag-drop';

import { RouterModule } from '@angular/router';



interface SubTask {
  id: number;
  title: string;
  completed: boolean;
}

interface Task {
  id: number;
  title: string;
  description?: string;
  dueDate?: Date;
  assignee?: string;
  status?: string;
  priority?: 'Low' | 'Medium' | 'High';
  completed: boolean;
  subTasks: SubTask[];
  // Propriétés pour l'affichage
  showSubTaskForm?: boolean;
  newSubTaskTitle?: string;
}

interface Column {
  name: string;
  tasks: Task[];
}

interface Activity {
  user: string;
  action: string;
  taskTitle: string;
  date: Date;
}

@Component({
  selector: 'app-dashboard-member',
  standalone: true,
  imports: [CommonModule, RouterModule,FormsModule, DragDropModule],
  templateUrl: './dashboard-member.component.html',
  styleUrls: ['./dashboard-member.component.css']
})
export class DashboardMemberComponent {
  currentUser = 'Ameni'; 
  isSidebarOpen = true;
  memberName = 'Ameni';

  searchQuery: string = '';
  selectedFilter: string = 'all';


  columns: Column[] = [
    { name: 'À faire', tasks: [] },
    { name: 'En cours', tasks: [] },
    { name: 'En révision', tasks: [] },
    { name: 'Terminé', tasks: [] }
  ];

  tasks: Task[] = [
    {
      id: 1,
      title: 'Développer le dashboard',
      completed: false,
      subTasks: [
        { id: 1, title: 'Créer les cartes KPI', completed: false },
        { id: 2, title: 'Intégrer le calendrier', completed: true }
      ]
    },
    {
      id: 2,
      title: 'Préparer la présentation',
      completed: false,
      subTasks: []
    }
  ];

  activityLogs: Activity[] = [
    { user: 'Ameni', action: 'déplacé', taskTitle: 'Tâche 1', date: new Date(Date.now() - 3600*1000) },
    { user: 'John', action: 'créé', taskTitle: 'Tâche 2', date: new Date(Date.now() - 7200*1000) }
  ];

  constructor() {
    // Initialiser les colonnes avec les tâches par défaut (À faire)
    this.columns[0].tasks = [...this.tasks];
  }

  toggleSidebar() {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  drop(event: CdkDragDrop<Task[]>) {
    if (event.previousContainer === event.container) {
      const moved = event.container.data.splice(event.previousIndex, 1)[0];
      event.container.data.splice(event.currentIndex, 0, moved);
    } else {
      const moved = event.previousContainer.data.splice(event.previousIndex, 1)[0];
      event.container.data.splice(event.currentIndex, 0, moved);
    }
  }

  openTaskModal(task: Task) {
    alert(`Tâche: ${task.title}\nDescription: ${task.description || 'N/A'}\nAssignée à: ${task.assignee || this.memberName}`);
  }

  addNewTask() {
    const newTask: Task = {
      id: Date.now(),
      title: 'Nouvelle tâche',
      description: '',
      dueDate: new Date(),
      assignee: this.memberName,
      status: 'À faire',
      completed: false,
      subTasks: []
    };
    this.columns[0].tasks.push(newTask);
  }

  filterTasks(tasks: Task[]) {
    return tasks.filter(task => {
      const matchesQuery = this.searchQuery ? task.title.toLowerCase().includes(this.searchQuery.toLowerCase()) : true;
      const matchesStatus = this.selectedFilter === 'all' ? true : task.status === this.selectedFilter;
      return matchesQuery && matchesStatus;
    });
  }

  // ===== Sous-tâches =====
  toggleSubTaskForm(task: Task) {
    task.showSubTaskForm = !task.showSubTaskForm;
  }

  addSubTask(task: Task) {
    if (task.newSubTaskTitle && task.newSubTaskTitle.trim() !== '') {
      const newSub: SubTask = {
        id: task.subTasks.length + 1,
        title: task.newSubTaskTitle,
        completed: false
      };
      task.subTasks.push(newSub);
      task.newSubTaskTitle = '';
      task.showSubTaskForm = false;
    }
  }
}
