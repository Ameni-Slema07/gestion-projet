import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgChartsModule } from 'ng2-charts';
import { RouterModule } from '@angular/router';
import { ChartData, ChartType } from 'chart.js';

import { ChatMenuComponent } from '../../discussions/chat-menu/chat-menu.component';

@Component({
  selector: 'app-manager-dashboard',
  standalone: true,
  imports: [CommonModule,NgChartsModule, RouterModule,ChatMenuComponent],
  templateUrl: './manager-dashboard.component.html',
  styleUrls: ['./manager-dashboard.component.css']
})



export class ManagerDashboardComponent {

   openModal: boolean = false;

  openAttentionModal() {
    this.openModal = true;
  }

  closeAttentionModal() {
    this.openModal = false;
  }

   // Toggle sidebar
  isSidebarOpen = true; // par défaut le sidebar est ouvert

  toggleSidebar() {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

   isProjectSubMenuOpen = false;

  toggleProjectSubMenu() {
    this.isProjectSubMenuOpen = !this.isProjectSubMenuOpen;
  }
  // Données des widgets
  projectsCount = 5;
  overdueTasks = 12;
  teamMembers = 8;
  aiAlerts = '2 projets risquent de dépasser les délais';

  // Palette pastel
  pastelColors = ['#A3CEF1', '#FBC4AB', '#C7EFCF', '#FDE2E4', '#E5D4ED', '#FFF1A3'];

  // Graphique Doughnut : Répartition des tâches
  tasksChartLabels: string[] = ['Terminé', 'En cours', 'En retard'];
  tasksChartData: ChartData<'doughnut'> = {
    labels: this.tasksChartLabels,
    datasets: [
      { data: [30, 50, 20], backgroundColor: this.pastelColors.slice(0, 3) }
    ]
  };
  tasksChartType: ChartType = 'doughnut';

// Graphique Bar : Progression des projets
projectsProgressLabels: string[] = ['Projet A', 'Projet B', 'Projet C', 'Projet D'];
projectsProgressData: ChartData<'bar'> = {
  labels: this.projectsProgressLabels,
  datasets: [
    {
      data: [70, 45, 80, 60],
      label: 'Avancement (%)',
      // Remplacer le rose par un bleu pastel clair
      backgroundColor: ['#A3CEF1', '#A3CEF1', '#A3CEF1', '#A3CEF1']
    }
  ]
};
projectsProgressType: ChartType = 'bar';

  // Graphique Line : Progression sur le temps
  projectsLineLabels: string[] = ['Semaine 1', 'Semaine 2', 'Semaine 3', 'Semaine 4'];
  projectsLineData: ChartData<'line'> = {
    labels: this.projectsLineLabels,
    datasets: [
      {
        label: 'Projets terminés (%)',
        data: [20, 35, 60, 80],
        borderColor: this.pastelColors[0],
        backgroundColor: this.pastelColors[0] + '33', // transparence
        fill: true,
        tension: 0.4
      }
    ]
  };
  projectsLineType: ChartType = 'line';

  // Graphique Bar : Membres par projet
  membersChartLabels: string[] = ['Projet A', 'Projet B', 'Projet C', 'Projet D'];
  membersChartData: ChartData<'bar'> = {
    labels: this.membersChartLabels,
    datasets: [
      { label: 'Nombre de membres', data: [5, 3, 4, 2], backgroundColor: this.pastelColors.slice(0, 4) }
    ]
  };
  membersChartType: ChartType = 'bar';

  // Graphique Radar : Compétences des membres
  membersSkillsLabels: string[] = ['Gestion', 'Dev', 'Design', 'Marketing', 'QA'];
  membersSkillsData: ChartData<'radar'> = {
    labels: this.membersSkillsLabels,
    datasets: [
      { label: 'Alice', data: [4, 3, 5, 2, 4], backgroundColor: this.pastelColors[0] + '66', borderColor: this.pastelColors[0] },
      { label: 'Bob', data: [3, 5, 2, 4, 3], backgroundColor: this.pastelColors[1] + '66', borderColor: this.pastelColors[1] }
    ]
  };
  membersSkillsType: ChartType = 'radar';

  // Tableau projets récents
recentProjects = [
  { name: 'Projet A', status: 'En cours', deadline: '2025-10-30', teamMembers: 5 },
  { name: 'Projet B', status: 'Terminé', deadline: '2025-09-20', teamMembers: 3 },
  { name: 'Projet C', status: 'En retard', deadline: '2025-09-25', teamMembers: 4 },
];

}
