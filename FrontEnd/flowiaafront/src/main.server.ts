import { enableProdMode } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';

// Si tu veux activer le mode production, mets true ici
const production = false;

if (production) {
  enableProdMode();
}

// Export d'une fonction de bootstrap pour SSR
export default function bootstrap() {
  return bootstrapApplication(AppComponent);
}
