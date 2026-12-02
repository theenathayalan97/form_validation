import { Component, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Auth } from '../service/auth';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login implements OnInit {
  loginAddForm!: FormGroup;
  errorMessage = signal('');
  loading = signal(false);

  constructor(private data: FormBuilder, private router: Router, private auth: Auth) {}

  ngOnInit(): void {
    this.loginform();
    // Clear the backend error as soon as the user edits the form.
    this.loginAddForm.valueChanges.subscribe(() => this.errorMessage.set(''));
  }

  loginform() {
    this.loginAddForm = this.data.group({
      username: ['', Validators.required],
      password: ['', Validators.required],
    });
  }

  login() {
    if (this.loginAddForm.invalid) {
      this.loginAddForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    // console.log("login credential")
    this.auth.login(this.loginAddForm.value).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/profile']);
      },
      error: (err) => {
        this.loading.set(false);
        // Show the message sent by the backend (e.g. "Invalid username or password").
        this.errorMessage.set(
          err.status === 0
            ? 'Cannot reach the server. Is the backend running?'
            : err.error?.message || 'Login failed',
        );
      },
    });
  }
}
