import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { importProvidersFrom } from '@angular/core';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { ReactiveFormsModule } from '@angular/forms';
import { BrowserAnimationsModule, provideAnimations } from '@angular/platform-browser/animations';

import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';
import { AuthService } from './app/services/auth/auth.service';
import { AuthGuard } from './app/guards/auth.guard';
import { AdminGuard } from './app/guards/admin.guard';
import { AuthInterceptor } from './app/services/auth/Auth.interceptor';

/* ======= SHIM NODE GLOBALS POUR LE NAVIGATEUR ======= */
declare global {
  interface Window {
    global: any;
    process?: any;
  }
}

if (typeof (window as any).global === 'undefined') {
  (window as any).global = window;
}

if (typeof (window as any).process === 'undefined') {
  (window as any).process = { env: { DEBUG: undefined } };
}
/* ==================================================== */

// Bootstrap principal sans module
bootstrapApplication(AppComponent, {
  providers: [
    provideRouter(routes),
    provideAnimations(),
    importProvidersFrom(
      HttpClientModule,
      ReactiveFormsModule,
      BrowserAnimationsModule
    ),

    // Services et guards
    AuthService,
    AuthGuard,
    AdminGuard,

    // Intercepteur JWT
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },
  ],
}).catch((err) => console.error(err));
