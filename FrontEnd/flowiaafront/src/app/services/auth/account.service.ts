import { Injectable } from '@angular/core';
import {HttpClient, HttpParams} from "@angular/common/http";
import {Observable} from "rxjs";

import {FormGroup} from "@angular/forms";


import {Router} from "@angular/router";
import { UserDTO } from '../../models/auth/userDTO';

import { AccountStatusStats } from '../../models/auth/AccountStatusStats';
import { EditProfileRequest } from '../../models/auth/editProfileRequest';
import { UpdatePasswordRequest } from '../../models/auth/updatePasswordRequest';
import { SignupRequest } from '../../models/auth/signupRequest';



@Injectable({
  providedIn: 'root'
})
export class AccountService {

  host = "http://localhost:8085/user/account/";

  constructor(private http: HttpClient, private router:Router) {
  }

  public listAccounts():Observable<UserDTO[]>{
    return this.http.get<UserDTO[]>(this.host+"list-accounts");
  }

  public banAccount(userName:string):Observable<void>{
    const params = new HttpParams()
      .set('userName', userName)
    return this.http.post<void>(this.host+"ban-account",null,{
      params
    });
  }

  public enableAccount(userName:string):Observable<void>{
    const params = new HttpParams()
      .set('userName', userName)
    return this.http.post<void>(this.host+"enable-account",null,{
      params
    });
  }

  public createAccount(data: SignupRequest): Observable<any> {
    return this.http.post<any>("http://localhost:8085/user/auth/signup", data);
  }

  public getPrincipal():Observable<UserDTO>{
    return this.http.get<UserDTO>(this.host+"profile");
  }
 getPrincipalByUsername(username: string): Observable<UserDTO> {
    return this.http.get<UserDTO>(`${this.host}profile/${username}`);
  }
  public getAccountStatusStats():Observable<AccountStatusStats>{
    return this.http.get<AccountStatusStats>(this.host+"get-status-stats");
  }

  public editProfile(data:EditProfileRequest):Observable<string>{
    return this.http.post<string>(this.host+"edit-profile", data, {responseType:'text' as 'json'});
  }

  public editProfileOf(username: string, data: EditProfileRequest): Observable<string> {
    return this.http.post<string>(
      this.host + "admin/edit-profile/" + encodeURIComponent(username),
      data,
      { responseType: 'text' as 'json' }
    );
  }

  public updatePassword(data:UpdatePasswordRequest):Observable<string>{
    return this.http.post<string>(this.host+"update-password", data, {responseType:'text' as 'json'});
  }

  logout() {
    localStorage.clear();
    this.router.navigate(['']);
  }

  public hasActiveSubscription(): boolean {
    // Implement logic to check if the user has an active subscription
    // For example, check local storage or make a backend API call
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return user && user.subscriptions && user.subscriptions.some((sub: any) => sub.active);
  }
}
