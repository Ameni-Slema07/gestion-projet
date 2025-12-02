// src/app/models/message.model.ts

export interface Message {
  id?: number;                 // id du message (optionnel)
  content: string;             // texte du message

  senderId: string;            // identifiant de l’expéditeur (userName ou id)
  receiverId?: string;         // utilisé si message privé (optionnel)
  teamId?: string;             // id de l’équipe / chat room

  timestamp?: string | Date;   // date d’envoi
  status?: 'SENT' | 'DELIVERED' | 'READ' | string;  // statut éventuel
  type?: 'CHAT' | 'JOIN' | 'LEAVE' | string; // type de message

  // Champs UI (front‑only, pas envoyés au backend)
  showActions?: boolean;
  reactions?: string[];
}
