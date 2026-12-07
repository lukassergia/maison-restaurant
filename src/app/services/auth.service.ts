import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService, LoginRequest, LoginResponse, ProfileDto, RegisterRequest, EditUserRequest } from './api.service';
import { tap } from 'rxjs';

const ACCESS_KEY = 'maison_access_token';
const REFRESH_KEY = 'maison_refresh_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);
  private readonly access = signal<string | null>(sessionStorage.getItem(ACCESS_KEY));
  readonly isAuthenticated = computed(() => !!this.access());
  readonly accessToken = this.access.asReadonly();

  login(payload: LoginRequest) {
    return this.api.login(payload).pipe(tap(response => this.acceptTokens(response)));
  }
  register(payload: RegisterRequest) { return this.api.register(payload); }
  verifyEmail(email: string, code: string) {
    return this.api.verifyEmail({ email, code }).pipe(tap(response => this.acceptTokens(response)));
  }
  resendVerification(email: string) { return this.api.resendVerification(email); }
  getProfile() { return this.api.getProfile(); }
  
  updateProfile(payload: Partial<EditUserRequest>) {
  return this.api.updateProfile(payload);
}

  logout(redirect = true): void {
    sessionStorage.removeItem(ACCESS_KEY);
    sessionStorage.removeItem(REFRESH_KEY);
    this.access.set(null);
    if (redirect) void this.router.navigate(['/account/login']);
  }

  private acceptTokens(response: LoginResponse): void {
    if (response.accessToken && response.isVerified) {
      sessionStorage.setItem(ACCESS_KEY, response.accessToken);
      if (response.refreshToken) sessionStorage.setItem(REFRESH_KEY, response.refreshToken);
      this.access.set(response.accessToken);
    }
  }
}
