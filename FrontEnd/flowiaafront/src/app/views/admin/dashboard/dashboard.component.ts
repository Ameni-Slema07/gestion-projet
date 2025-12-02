import { Component, AfterViewInit, Inject, PLATFORM_ID, ViewChild, ElementRef } from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';
import { NavbarComponent } from '../../shared/navbar/navbar.component';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { Chart, registerables } from 'chart.js';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, NavbarComponent, SidebarComponent, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements AfterViewInit {





  isSidebarOpen = true;

  constructor(@Inject(PLATFORM_ID) private platformId: Object  ) {
    if (isPlatformBrowser(this.platformId)) {
      Chart.register(...registerables); // Enregistre Chart.js côté navigateur
    }
  }

  toggleSidebar() {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  // Références aux canvas pour les charts
  @ViewChild('projectsChart') projectsChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('tasksChart') tasksChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('usersChart') usersChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('overdueChart') overdueChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('projectStatsChart') projectStatsChartRef!: ElementRef<HTMLCanvasElement>;

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.createCharts();
  }

  private createCharts(): void {
    this.createProjectsChart();
    this.createTasksChart();
    this.createUsersChart();
    this.createOverdueChart();
    this.createProjectStatsChart();
  }

  private createProjectsChart(): void {
    new Chart(this.projectsChartRef.nativeElement, {
      type: 'bar',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        datasets: [{
          label: 'Projects',
          data: [2, 5, 3, 6, 4, 4],
          backgroundColor: '#3b82f6',
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false, // important pour afficher correctement
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true } }
      }
    });
  }

  private createTasksChart(): void {
    new Chart(this.tasksChartRef.nativeElement, {
      type: 'line',
      data: {
        labels: ['Jan','Feb','Mar','Apr','May','Jun'],
        datasets: [{
          label: 'Tasks',
          data: [20, 35, 50, 60, 80, 135],
          borderColor: '#10b981',
          backgroundColor: 'rgba(16,185,129,0.1)',
          fill: true,
          tension: 0.4,
          pointRadius: 4,
          pointHoverRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true } }
      }
    });
  }

  private createUsersChart(): void {
    new Chart(this.usersChartRef.nativeElement, {
      type: 'line',
      data: {
        labels: ['Jan','Feb','Mar','Apr','May','Jun'],
        datasets: [{
          label: 'Users',
          data: [5, 10, 18, 28, 40, 52],
          borderColor: '#f59e0b',
          backgroundColor: 'rgba(245,158,11,0.2)',
          fill: true,
          tension: 0.4,
          pointRadius: 4,
          pointHoverRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true } }
      }
    });
  }

  private createOverdueChart(): void {
    new Chart(this.overdueChartRef.nativeElement, {
      type: 'doughnut',
      data: {
        labels: ['Overdue', 'On Time'],
        datasets: [{
          data: [7, 17],
          backgroundColor: ['#ef4444', '#10b981']
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '70%',
        plugins: {
          legend: { position: 'bottom', labels: { color:'#374151', font:{size:12} } },
          tooltip: { enabled:true }
        }
      }
    });
  }

  private createProjectStatsChart(): void {
    new Chart(this.projectStatsChartRef.nativeElement, {
      type: 'doughnut',
      data: {
        labels: ['In Progress','Completed','Overdue'],
        datasets: [{
          data: [24, 18, 7],
          backgroundColor: ['#3b82f6','#10b981','#ef4444'],
          borderWidth: 0,
          hoverOffset: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '70%',
        plugins: {
          legend: { display:true, position:'right', labels:{ color:'#374151', font:{size:12} } },
          tooltip: { enabled:true }
        }
      }
    });
  }

}
