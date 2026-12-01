import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export const API_URL = 'http://localhost:8000/api';
const TOKEN_KEY = 'token';

export interface AuthResponse {
  token: string;
  user: { id: string; username: string };
}

@Injectable({
  providedIn: 'root',
})
export class Auth {
  constructor(private http: HttpClient) {}

  login(data: { username: string; password: string }): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${API_URL}/login`, data)
      .pipe(tap((res) => localStorage.setItem(TOKEN_KEY, res.token)));
  }

  register(data: { username: string; password: string }): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${API_URL}/register`, data)
      .pipe(tap((res) => localStorage.setItem(TOKEN_KEY, res.token)));
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }
}
