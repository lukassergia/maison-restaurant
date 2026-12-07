import { Component, signal, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';

type AuthMode = 'login' | 'register' | 'verify';

@Component({
  selector: 'app-auth', standalone: true, imports: [ReactiveFormsModule],
  templateUrl: './auth.html', styleUrl: './auth.css'
})
export class Auth {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly mode = signal<AuthMode>('login');
  readonly submitted = signal(false);
  readonly busy = signal(false);
  readonly message = signal('');
  readonly error = signal('');
  readonly pendingEmail = signal('');
  readonly form = this.fb.nonNullable.group({
    firstName: [''],
    lastName: [''],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    code: ['']
  });

  setMode(mode: AuthMode): void {
    this.mode.set(mode);
    this.message.set('');
    this.error.set('');
    this.submitted.set(false);
    this.form.controls.password.updateValueAndValidity();
  }

  submit(): void {
    this.submitted.set(true);
    this.message.set('');
    this.error.set('');
    const mode = this.mode();
    if (mode === 'register') {
      this.form.controls.firstName.setValidators([Validators.required]);
      this.form.controls.lastName.setValidators([Validators.required]);
      this.form.controls.firstName.updateValueAndValidity();
      this.form.controls.lastName.updateValueAndValidity();
    }
    if (mode === 'verify') {
      this.form.controls.code.setValidators([Validators.required, Validators.minLength(4)]);
      this.form.controls.code.updateValueAndValidity();
    }
    const controls = mode === 'register'
      ? [this.form.controls.firstName, this.form.controls.lastName, this.form.controls.email, this.form.controls.password]
      : mode === 'verify'
        ? [this.form.controls.email, this.form.controls.code]
        : [this.form.controls.email, this.form.controls.password];
    if (controls.some(control => control.invalid)) {
      controls.forEach(control => control.markAsTouched());
      return;
    }

    this.busy.set(true);
    const value = this.form.getRawValue();
    if (mode === 'register') {
      this.auth.register({ firstName: value.firstName, lastName: value.lastName, email: value.email, password: value.password }).subscribe({
       next: () => {
       this.pendingEmail.set(value.email);
       this.form.controls.email.setValue(value.email);
       this.setMode('verify');
       this.message.set(
        'Account created. If you have not received a verification code, request a new one.'
       );
        this.busy.set(false);
       },
        error: error => this.fail(error, 'Registration failed.')
      });
    } else if (mode === 'verify') {
      this.auth.verifyEmail(value.email, value.code).subscribe({
        next: response => {
          this.busy.set(false);
          if (response.isVerified && response.accessToken) {
            this.message.set('Email verified. Welcome to Maison!');
            void this.router.navigate(['/account/profile']);
          } else {
            this.error.set('Verification was accepted, but the API did not return a verified access token. Please try signing in.');
          }
        },
        error: error => this.fail(error, 'Email verification failed.')
      });
    } else {
      this.auth.login({ email: value.email, password: value.password }).subscribe({
        next: response => {
          this.busy.set(false);
          if (response.isVerified && response.accessToken) {
            void this.router.navigate(['/account/profile']);
          } else {
            this.pendingEmail.set(value.email);
            this.setMode('verify');
            this.message.set('Your email is not verified yet. Enter your verification code or request a new one.');
          }
        },
        error: error => this.fail(error, 'Sign in failed.')
      });
    }
  }

  resendCode(): void {
    const email = this.pendingEmail() || this.form.controls.email.value;
    if (!email) { this.error.set('Enter your email address first.'); return; }
    this.busy.set(true);
    this.auth.resendVerification(email).subscribe({
      next: () => { this.busy.set(false); this.message.set('A new verification code has been requested.'); },
      error: error => this.fail(error, 'Could not resend the verification code.')
    });
  }

  private fail(error: unknown, fallback: string): void {
    this.busy.set(false);
    const response = error as HttpErrorResponse;
    const apiMessage = response.error?.detail || response.error?.title || response.error?.message;
    this.error.set(apiMessage || fallback);
  }
}
