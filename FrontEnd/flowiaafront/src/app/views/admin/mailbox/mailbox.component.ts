import { RouterModule } from "@angular/router";
import { Component, OnInit } from "@angular/core";
import { SidebarComponent } from "../../shared/sidebar/sidebar.component";
import { NavbarComponent } from "../../shared/navbar/navbar.component";
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FullCalendarModule } from '@fullcalendar/angular';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import { CalendarOptions, EventInput, DateSelectArg, EventClickArg } from '@fullcalendar/core';

@Component({
  selector: 'app-mailbox',
  standalone: true,
  imports: [RouterModule, NavbarComponent, SidebarComponent, CommonModule, FormsModule, FullCalendarModule],
  templateUrl: './mailbox.component.html',
  styleUrls: ['./mailbox.component.css']
})
export class MailComponent implements OnInit {

  // === Sidebar ===
  isSidebarOpen = true;
  toggleSidebar() { this.isSidebarOpen = !this.isSidebarOpen; }

  // === Email ===
  toEmail = '';
  subject = '';
  message = '';
  inbox: any[] = [
    { from: 'admin@company.com', subject: 'Rapport projet', body: 'Bonjour, merci d’envoyer le rapport du projet avant vendredi.', date: '2025-09-25' },
    { from: 'teammate@company.com', subject: 'Question sur la tâche', body: 'Peux-tu clarifier les exigences de la tâche 24 ?', date: '2025-09-24' }
  ];
  selectedMessageIndex: number | null = null;
  selectedMessage: any = null;
  replyMessage = '';

  // === Modale d'alerte ===
  showAlert = false;
  alertMessage = '';
  sentEmails: string[] = [];

  // === Modale création d'événement ===
  showEventModal = false;
  eventName = '';
  eventDate = '';

  // === Calendrier ===
  calendarOptions: CalendarOptions = {
    plugins: [dayGridPlugin, interactionPlugin],
    initialView: 'dayGridMonth',
    selectable: true,
    events: [],
    select: this.onDateSelect.bind(this),
    eventClick: this.onEventClick.bind(this)
  };
  events: EventInput[] = [];

  // === Notifications sidebar ===
  notifications: string[] = [];

  ngOnInit() {
    // Vérifier quotidiennement les événements proches
    setInterval(() => this.checkUpcomingEvents(), 60 * 1000); // chaque minute
  }

  // === Email ===
  sendEmail() {
    if (!this.toEmail || !this.subject || !this.message) return this.showError('Veuillez remplir tous les champs.');
    const key = `${this.toEmail}-${this.subject}-${this.message}`;
    if (this.sentEmails.includes(key)) return this.showError('Cet email a déjà été envoyé.');
    this.sentEmails.push(key);
    alert(`✅ Email envoyé à ${this.toEmail}`);
    this.toEmail = this.subject = this.message = '';
  }

  openMessage(index: number) {
    this.selectedMessageIndex = index;
    this.selectedMessage = this.inbox[index];
    this.replyMessage = '';
  }

  sendReply() {
    if (!this.replyMessage.trim()) return this.showError('Le message de réponse est vide.');
    alert(`✅ Réponse envoyée à ${this.selectedMessage.from}`);
    this.replyMessage = '';
  }

  showError(msg: string) { this.alertMessage = msg; this.showAlert = true; }
  closeAlert() { this.showAlert = false; this.alertMessage = ''; }

  // === Calendrier ===
  onDateSelect(selectInfo: DateSelectArg) {
    // Pré-remplir la date sélectionnée et ouvrir la modale
    this.eventDate = selectInfo.startStr;
    this.showEventModal = true;
  }

  onEventClick(clickInfo: EventClickArg) {
    alert(`Événement : ${clickInfo.event.title} le ${clickInfo.event.startStr}`);
  }

  // Ajouter un événement
  addEvent() {
    if (!this.eventName.trim()) {
      this.showError('⚠️ Veuillez remplir le nom de l’événement.');
      return;
    }
    if (!this.eventDate) {
      this.showError('⚠️ Veuillez choisir une date pour l’événement.');
      return;
    }

    const newEvent: EventInput = {
      title: this.eventName,
      start: this.eventDate,
      allDay: true
    };

    this.events = [...this.events, newEvent];
    this.calendarOptions.events = this.events;

    // Ajouter notification + mail simulé
    const msg = `Nouvel événement : ${this.eventName} le ${this.eventDate}`;
    this.notifications.push(msg);
    this.inbox.push({
      from: 'system@company.com',
      subject: `Nouvel événement créé : ${this.eventName}`,
      body: `Vous avez ajouté un événement prévu pour le ${this.eventDate}.`,
      date: new Date().toISOString().split('T')[0]
    });

    // Reset formulaire et fermer la modale
    this.eventName = '';
    this.eventDate = '';
    this.showEventModal = false;
  }

  closeEventModal() {
    this.showEventModal = false;
    this.eventName = '';
    this.eventDate = '';
  }

  // Vérifie les événements proches (ex : 1 jour avant)
  checkUpcomingEvents() {
    const now = new Date();
    this.events.forEach(ev => {
      const eventDate = new Date(ev.start as string);
      const diff = (eventDate.getTime() - now.getTime()) / (1000 * 60 * 60); // heures
      if (diff > 0 && diff < 24) {
        const msg = `⚠️ Événement proche : ${ev.title} prévu le ${ev.start}`;
        if (!this.notifications.includes(msg)) this.notifications.push(msg);
        if (!this.inbox.find(mail => mail.subject === msg)) {
          this.inbox.push({
            from: 'system@company.com',
            subject: msg,
            body: `N’oubliez pas : l’événement "${ev.title}" aura lieu bientôt.`,
            date: new Date().toISOString().split('T')[0]
          });
        }
      }
    });
  }
}
