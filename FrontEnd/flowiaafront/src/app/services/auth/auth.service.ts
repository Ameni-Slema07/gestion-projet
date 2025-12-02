import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable } from "rxjs";
import { Router } from "@angular/router";
import { jwtDecode } from 'jwt-decode';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  host = "http://localhost:8085/user/auth/";

  constructor(private http: HttpClient, private router: Router) {}

  // === ACCOUNT CREATION ===
  public createAccount(data: any): Observable<any> {
    console.log('[AuthService] Creating account with payload:', data);
    return this.http.post<any>(this.host + "signup", data);
  }

  // === LOGIN ===
  public login(userName: string, password: string, deviceId: string): Observable<any> {
    console.log(`[AuthService] Logging in with username=${userName}, deviceId=${deviceId}`);
    const params = new HttpParams()
      .set('username', userName)
      .set('password', password)
      .set('deviceId', deviceId);

    return this.http.post<any>(this.host + "login", null, { params });
  }

  // === TOKEN EXPIRATION ===
  public isTokenExpired(token: string): boolean {
    try {
      const decodedToken: any = jwtDecode(token);
      const currentTime = new Date().getTime() / 1000;
      const expired = decodedToken.exp < currentTime;
      console.log(`[AuthService] Token exp: ${decodedToken.exp}, now: ${currentTime}, expired=${expired}`);
      return expired;
    } catch (error) {
      console.error('[AuthService] Error decoding token', error);
      return true;
    }
  }

  // === PASSWORD RESET ===
  public requestDeviceReset(username: string): Observable<any> {
    console.log(`[AuthService] Requesting device reset for username=${username}`);
    const params = new HttpParams().set('username', username);
    return this.http.post<any>(this.host + "request-reset", null, { params });
  }

  public resetPassword(confirmationKey: string, newPassword: string): Observable<any> {
    console.log(`[AuthService] Resetting password with confirmationKey=${confirmationKey}`);
    const params = new HttpParams()
      .set('confirmationKey', confirmationKey)
      .set('newPassword', newPassword);
    return this.http.post<any>(this.host + "reset-password", null, {
      params,
      responseType: 'text' as 'json'
    });
  }

  public forgotPassword(emailAddress: string): Observable<any> {
    console.log(`[AuthService] Forgot password for email=${emailAddress}`);
    const params = new HttpParams().set('emailAddress', emailAddress);
    return this.http.post<any>(this.host + 'forgot-password', null, { params });
  }

  // === LOCAL STORAGE ===
  public setToLocalStorage(key: string, value: string) {
    console.log(`[AuthService] Setting localStorage[${key}] =`, value);
    localStorage.setItem(key, value);
  }

  public getFromLocalStorage(key: string) {
    const val = localStorage.getItem(key);
    console.log(`[AuthService] getFromLocalStorage(${key}) ->`, val);
    return val;
  }

  // === LOGOUT ===
  logout() {
    console.log('[AuthService] Logging out, clearing tokens...');
    localStorage.removeItem('accessToken');
    localStorage.removeItem('role');
    this.router.navigate(['/login']);
  }

  // === AUTHENTICATION CHECK ===
  public isAuthenticated(): boolean {
    const token = this.getFromLocalStorage('accessToken');
    if (!token) {
      console.warn('[AuthService] No token found in storage');
      return false;
    }

    try {
      const decodedToken: any = jwtDecode(token);
      const isValid = decodedToken.exp > (new Date().getTime() / 1000);
      console.log('[AuthService] Token valid:', isValid, decodedToken);
      return isValid;
    } catch (error) {
      console.error('[AuthService] Error decoding token', error);
      return false;
    }
  }

  // === TOKEN DECODING ===
  public decodeToken(token: string): any {
    try {
      const decoded = jwtDecode(token);
      console.log('[AuthService] Decoded token:', decoded);
      return decoded;
    } catch (error) {
      console.error('[AuthService] Error decoding token', error);
      return null;
    }
  }

 // === ROLE EXTRACTION ===
  public getUserRole(): string | null {
    const token = this.getFromLocalStorage('accessToken');
    if (!token) {
      console.warn('[AuthService] No token found for role extraction');
      return null;
    }

    const decodedToken = this.decodeToken(token);
    if (decodedToken && decodedToken.scope) {
      console.log('[AuthService] Extracted role from token.scope =', decodedToken.scope);
      return decodedToken.scope;
    } else {
      console.error('[AuthService] Role is missing or token invalid:', decodedToken);
      return null;
    }
  }

  // === DEVICE ID HANDLING ===
  public getDeviceId(): Promise<string> {
    console.log('[AuthService] Attempting to retrieve deviceId...');
    return new Promise((resolve) => {
      const request = indexedDB.open("DeviceDatabase", 1);

      request.onerror = (event) => {
        console.error("[AuthService] IndexedDB error:", event);
        const fallback = this.getDeviceIdFromCookie();
        console.log("[AuthService] Fallback deviceId from cookie:", fallback);
        resolve(fallback);
      };

      request.onsuccess = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        const transaction = db.transaction(["devices"]);
        const store = transaction.objectStore("devices");
        const getRequest = store.get(1);

        getRequest.onsuccess = () => {
          if (getRequest.result?.deviceId) {
            console.log("[AuthService] Retrieved deviceId from IndexedDB:", getRequest.result.deviceId);
            resolve(getRequest.result.deviceId);
          } else {
            const newDeviceId = this.generateUUID();
            console.warn("[AuthService] No existing deviceId found, generating new one:", newDeviceId);
            this.saveDeviceIdInIndexedDB(newDeviceId);
            this.setToCookie('deviceId', newDeviceId, 3650);
            resolve(newDeviceId);
          }
        };

        getRequest.onerror = (event) => {
          console.error("[AuthService] Error reading IndexedDB:", event);
          const fallback = this.getDeviceIdFromCookie();
          console.log("[AuthService] Fallback deviceId from cookie:", fallback);
          resolve(fallback);
        };
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        db.createObjectStore("devices", { keyPath: "id" });
      };
    });
  }

  private saveDeviceIdInIndexedDB(deviceId: string) {
    console.log("[AuthService] Saving deviceId in IndexedDB:", deviceId);
    const request = indexedDB.open("DeviceDatabase", 1);

    request.onsuccess = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      const transaction = db.transaction(["devices"], "readwrite");
      const store = transaction.objectStore("devices");
      store.put({ id: 1, deviceId });
    };

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      db.createObjectStore("devices", { keyPath: "id" });
    };
  }

  private setToCookie(key: string, value: string, expiresDays: number) {
    const date = new Date();
    date.setTime(date.getTime() + (expiresDays * 24 * 60 * 60 * 1000));
    const expires = "expires=" + date.toUTCString();
    document.cookie = `${key}=${value};${expires};path=/`;
    console.log(`[AuthService] Saved cookie ${key}=${value}`);
  }

  private getDeviceIdFromCookie(): string {
    const name = "deviceId=";
    const ca = decodeURIComponent(document.cookie).split(';');
    for (let c of ca) {
      c = c.trim();
      if (c.startsWith(name)) {
        const val = c.substring(name.length);
        console.log("[AuthService] Retrieved deviceId from cookie:", val);
        return val;
      }
    }
    const newId = this.generateUUID();
    console.warn("[AuthService] No cookie found, generating new deviceId:", newId);
    return newId;
  }

  private generateUUID(): string {
    const id = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
    return id;
  }
  // + utilitaire
public getAccessToken(): string | null {
  return this.getFromLocalStorage('accessToken');
}

// + extraction id utilisateur depuis le JWT ou localStorage
public getUserId(): number {
  const token = this.getAccessToken();
  if (token) {
    const decoded: any = this.decodeToken(token);
    // essais courants: userId | uid | sub
    const raw = decoded?.userId ?? decoded?.uid ?? decoded?.sub;
    const n = typeof raw === 'string' ? Number(raw) : raw;
    if (Number.isFinite(n)) return n as number;
  }
  // fallback éventuel si vous stockez l’objet user
  try {
    const user = JSON.parse(this.getFromLocalStorage('user') || 'null');
    if (user?.id && Number.isFinite(+user.id)) return +user.id;
  } catch {}
  return 0; // à gérer côté appelant
}

// remplacer votre getUserRole par une version normalisée


}
