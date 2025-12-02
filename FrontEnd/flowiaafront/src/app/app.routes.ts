import { Routes } from '@angular/router';

// 🔐 Auth & Home
import { HomeComponent } from './home/home.component';
import { LoginComponent } from './authentification/login/login.component';
import { RegisterComponent } from './authentification/register/register.component';
import { LogoutComponent } from './authentification/logout/logout.component';
import { ForgotpasswordComponent } from './authentification/forgotpassword/forgotpassword.component';
import { ResetpasswordComponent } from './authentification/resetpassword/resetpassword.component';

// 🧱 Layout principal

// 🧑‍💼 Admin
import { DashboardComponent } from './views/admin/dashboard/dashboard.component';
import { MailComponent } from './views/admin/mailbox/mailbox.component';

// 👨‍💼 Manager
import { ManagerDashboardComponent } from './views/manager/dashboard/manager-dashboard/manager-dashboard.component';
import { MailboxComponent } from './views/manager/mailbox/mailbox.component';
import { ChatMenuComponent } from './views/manager/discussions/chat-menu/chat-menu.component';
import { ChatWindowComponent } from './views/manager/discussions/chat-window/chat-window.component';
import { ProfileComponent } from './authentification/profile/profile.component';

// 👩‍💻 Member
import { DashboardMemberComponent } from './views/members/dashboard-member/dashboard-member.component';

// 🧩 Guards
import { AuthGuard } from './guards/auth.guard';
import { AdminGuard } from './guards/admin.guard';
import { LayoutRoleComponent } from './views/shared/layout-role/layout-role.component';
import { ProjectsBoardComponent } from './pages/projects/projects-board/projects-board.component';
import { TeamsManagerComponent } from './pages/projects/teams-manager/teams-manager.component';
import { TasksManagerComponent } from './pages/projects/tasks-manager/tasks-manager.component';
import { MyWorkComponent } from './pages/projects/my-work/my-work.component';
import { MyCalendarComponent } from './pages/projects/my-calendar/my-calendar.component';
import { AccountmanagementComponent } from './authentification/accountmanagement/accountmanagement.component';
import { AccountsCompetencesComponent } from './pages/projects/accounts-competences/accounts-competences.component';
import { MembersCompetencesComponent } from './pages/projects/members-competences/members-competences.component';
import { MemberManagementComponent } from './pages/projects/member-management/member-management.component';
import { ProjectOverviewComponent } from './pages/projects/project-overview/project-overview/project-overview.component';
import { ProjectCreateManagersComponent } from './pages/projects/project-create-managers/project-create-managers.component';
import { ProjectGanttComponent } from './pages/projects/project-gantt/project-gantt.component';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', component: HomeComponent },

  // 🔐 Authentification publique
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'forget-password', component: ForgotpasswordComponent },
  { path: 'newPass', component: ResetpasswordComponent },
  { path: 'logout', component: LogoutComponent },

  // 🧱 Layout principal (sidebar + navbar affichés ici)
  {
    path: '',
    component: LayoutRoleComponent,
    canActivate: [AuthGuard],
    children: [
      // ===== ADMIN =====
      { path: 'Admin/dashboard', component: DashboardComponent, canActivate: [AdminGuard] },
      { path: 'Admin/users', component: AccountmanagementComponent, canActivate: [AdminGuard] },
      { path: 'Admin/members', component: MemberManagementComponent, canActivate: [AdminGuard] },
      { path: 'Admin/user/Competence', component: AccountsCompetencesComponent, canActivate: [AdminGuard] },
      { path: 'Admin/mail', component: MailComponent, canActivate: [AdminGuard] },
      { path: 'Admin/profile', component: ProfileComponent },
      { path: 'Admin/projects', component: ProjectOverviewComponent, canActivate: [AdminGuard] },
      {
    path: 'projects/create',
    loadComponent: () =>
      import('./pages/projects/project-create-managers/project-create-managers.component')
        .then(m => m.ProjectCreateManagersComponent)
  },
      // ===== MANAGER =====
      { path: 'Manager/dashboard', component: ManagerDashboardComponent },
      { path: 'Manager/Gant', component: ProjectGanttComponent },

      { path: 'Manager/projects', component:  ProjectsBoardComponent},
     { path: 'Manager/addMembre', component: MemberManagementComponent },
      { path: 'Manager/taches', component: TasksManagerComponent },
      { path: 'Manager/Calender', component: MyCalendarComponent },
      { path: 'Manager/membres', component: TeamsManagerComponent },
      { path: 'Manager/Competence', component: MembersCompetencesComponent},
      { path: 'Manager/mailbox', component: MailboxComponent },

      { path: 'Manager/chat', component: ChatMenuComponent },
      { path: 'Manager/chat/:id', component: ChatWindowComponent },
      { path: 'Manager/profile', component: ProfileComponent },

      // ===== MEMBER =====
   
      { path: 'Member/mes-taches', component:  MyWorkComponent },
      { path: 'Member/Gant', component: ProjectGanttComponent },
      { path: 'Member/projects', component: ProjectsBoardComponent },
      { path: 'Member/calendar', component: MyCalendarComponent },
      { path: 'Member/profile', component: ProfileComponent },

      { path: 'chat/:teamId', component: ChatWindowComponent },

    ]
  },

  // 🚫 Fallback
  { path: '**', redirectTo: 'login' }
];
