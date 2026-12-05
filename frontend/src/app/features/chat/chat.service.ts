import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, map, Observable, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthApiResponse } from '../auth/models/login-response.model';
import { ChatRequest, ChatResponse } from './chat.model';

@Injectable({
  providedIn: 'root',
})
export class ChatService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/chat`;

  public sendMessage(payload: ChatRequest): Observable<ChatResponse> {
    return this.http.post<AuthApiResponse<ChatResponse>>(this.apiUrl, payload).pipe(
      map((response) => response.data),
      catchError((error: HttpErrorResponse) => {
        const message =
          error.error?.message ||
          error.message ||
          'Unable to reach the assistant right now. Please try again.';
        return throwError(() => new Error(message));
      }),
    );
  }
}
