// auth.interceptor.ts
import { Injectable } from '@angular/core';
import { HttpEvent, HttpInterceptor, HttpHandler, HttpRequest, HttpErrorResponse } from "@angular/common/http";
import { Observable, throwError } from "rxjs";
import { AuthService } from "./auth.service";
import { Router } from "@angular/router";
import { catchError } from 'rxjs/operators';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {

  constructor(private auth: AuthService, private router: Router) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const token = this.auth.getFromLocalStorage('accessToken');
    const isApiUrl = req.url.startsWith('http://localhost:8085'); // Ajuste si nécessaire
    const isPublicEndpoint = req.url.includes('/login') || req.url.includes('/signup') || req.url.includes('/forgot-password');

    if (token && !this.auth.isTokenExpired(token) && isApiUrl && !isPublicEndpoint) {
      const cloned = req.clone({
        headers: req.headers.set("Authorization", "Bearer " + token),
      });
      return next.handle(cloned).pipe(
        catchError(err => {
          if (err.status === 401) {
            this.auth.logout();
            this.router.navigate(['/home/login']);
          }
          return throwError(err);
        })
      );
    } else {
      return next.handle(req);
    }
  }
}
