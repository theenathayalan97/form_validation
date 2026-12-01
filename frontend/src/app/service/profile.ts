import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from './auth';

export interface ProfileData {
  name: string;
  place: string;
  city: string;
  description: string;
}

export interface ProfileRecord extends ProfileData {
  id: string;
  createdAt: string;
  updatedAt: string;
}

@Injectable({
  providedIn: 'root',
})
export class ProfileService {
  private url = `${API_URL}/profiles`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<ProfileRecord[]> {
    return this.http.get<ProfileRecord[]>(this.url);
  }

  getById(id: string): Observable<ProfileRecord> {
    return this.http.get<ProfileRecord>(`${this.url}/${id}`);
  }

  create(data: ProfileData): Observable<ProfileRecord> {
    return this.http.post<ProfileRecord>(this.url, data);
  }

  update(id: string, data: Partial<ProfileData>): Observable<ProfileRecord> {
    return this.http.put<ProfileRecord>(`${this.url}/${id}`, data);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
