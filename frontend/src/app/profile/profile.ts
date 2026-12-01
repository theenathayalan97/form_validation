import { Component, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ProfileRecord, ProfileService } from '../service/profile';
import { Auth } from '../service/auth';

@Component({
  selector: 'app-profile',
  imports: [ReactiveFormsModule],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile implements OnInit {
  profileDetails!: FormGroup;
  profiles = signal<ProfileRecord[]>([]);
  editingId = signal<string | null>(null);
  error = signal('');

  constructor(
    private fb: FormBuilder,
    private profileService: ProfileService,
    private auth: Auth,
    private router: Router,
  ) {}

  ngOnInit() {
    this.profileDetails = this.fb.group({
      name: ['', Validators.required],
      place: ['', Validators.required],
      city: ['', Validators.required],
      description: [''],
    });
    this.loadProfiles();
  }

  // READ
  loadProfiles() {
    this.profileService.getAll().subscribe({
      next: (list) => this.profiles.set(list),
      error: (err) => this.showError(err),
    });
  }

  // CREATE or UPDATE
  profile_update() {
    if (this.profileDetails.invalid) {
      this.profileDetails.markAllAsTouched();
      return;
    }
    const id = this.editingId();
    const request = id
      ? this.profileService.update(id, this.profileDetails.value)
      : this.profileService.create(this.profileDetails.value);

    request.subscribe({
      next: () => {
        this.resetForm();
        this.loadProfiles();
      },
      error: (err) => this.showError(err),
    });
  }

  edit(profile: ProfileRecord) {
    this.editingId.set(profile.id);
    this.profileDetails.patchValue(profile);
  }

  // DELETE
  remove(profile: ProfileRecord) {
    if (!confirm(`Delete profile "${profile.name}"?`)) return;
    this.profileService.delete(profile.id).subscribe({
      next: () => {
        if (this.editingId() === profile.id) this.resetForm();
        this.loadProfiles();
      },
      error: (err) => this.showError(err),
    });
  }

  resetForm() {
    this.editingId.set(null);
    this.profileDetails.reset({ name: '', place: '', city: '', description: '' });
    this.error.set('');
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }

  private showError(err: any) {
    this.error.set(err?.error?.message || 'Something went wrong');
  }
}
