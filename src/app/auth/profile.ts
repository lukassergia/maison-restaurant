import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../services/auth.service';
import { ProfileDto } from '../services/api.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-profile', standalone: true, imports: [ReactiveFormsModule],
  template: `
    <section class="profile-page">
      <div class="profile-card">
        <p class="eyebrow">YOUR ACCOUNT</p><h1>Welcome back<span>.</span></h1>
        @if (loading()) { <p>Loading your profile...</p> }
        @if (error()) { <p class="feedback error" role="alert">{{ error() }}</p> }
        <form [formGroup]="form" (ngSubmit)="save()">
          <label>First name<input formControlName="firstName"></label>
          <label>Last name<input formControlName="lastName"></label>
          <label>
           Email address
           <input [value]="email()" readonly>
           <small class="field-hint">Email address cannot be changed here.</small>
           </label>
          <label>Phone number<input formControlName="phoneNumber"></label>
          <label>Address<input formControlName="address"></label>
          <label>Age<input type="number" formControlName="age"></label>
          <button type="submit" [disabled]="saving()"> {{ saving() ? 'Saving...' : 'Save changes' }} </button>
        </form>
        @if (message()) { <p class="feedback" role="status">{{ message() }}</p> }
        <button class="logout" type="button" (click)="logout()">Sign out</button>
      </div>
    </section>
  `,
  styles: [`
    .profile-page{padding:90px 6%;min-height:65vh;background:#f8f6f2}.profile-card{max-width:650px;margin:auto;background:white;padding:38px;box-shadow:0 12px 45px #00000012}
    .eyebrow{color:#b58b52;letter-spacing:4px;font-size:12px;font-weight:700}.profile-card h1{font-size:36px;margin:12px 0 28px}.profile-card h1 span{color:#b58b52}
    form{display:grid;grid-template-columns:1fr 1fr;gap:16px}label{display:grid;gap:7px;font-weight:600}input{padding:12px;border:1px solid #ddd;min-width:0}
    form button,.logout{padding:13px 18px;border:0;background:#c9a36a;font-weight:700;cursor:pointer}form button{grid-column:1/-1}.logout{margin-top:16px;background:#eee}.feedback{margin:16px 0;color:#76572f}.error{color:#b23b32}
    @media(max-width:560px){.profile-card{padding:24px}form{grid-template-columns:1fr}}
  `]
})
export class Profile implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly message = signal('');
  readonly email = signal('');
  readonly form = this.fb.nonNullable.group({
    firstName: [''], lastName: [''], phoneNumber: [''], address: [''], age: [null as number | null]
  });

  ngOnInit(): void {
    this.auth.getProfile().subscribe({
      next: (profile: ProfileDto) => {
        this.email.set(profile.email ?? '');
        this.form.patchValue({
          firstName: profile.firstName ?? '', lastName: profile.lastName ?? '',
          phoneNumber: profile.phoneNumber ?? '', address: profile.address ?? '', age: profile.age
        });
        this.loading.set(false);
      },
      error: () => { this.error.set('Could not load your profile. Please sign in again.'); this.loading.set(false); }
    });
  }

  save(): void {
    this.saving.set(true); this.message.set(''); this.error.set('');
    this.auth.updateProfile(this.form.getRawValue()).subscribe({
      next: result => {
        this.saving.set(false);
        if (result.isSuccess) this.message.set('Your profile has been updated.');
        else this.error.set(result.error?.message ?? 'Could not update your profile.');
      },
      error: () => { this.saving.set(false); this.error.set('Could not save your profile.'); }
    });
  }

  logout(): void { this.auth.logout(); }
}
