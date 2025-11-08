import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Router } from '@angular/router';

interface User {
  id: number;
  email: string;
  password: string;
  name: string;
}

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  email: string = '';
  password: string = '';
  error: string = '';
  loading: boolean = false;

  constructor(private http: HttpClient, private router: Router) {}

  login() {
    this.error = '';
    
    // Basic validation with animation trigger
    if (!this.email || !this.password) {
      this.error = 'Please fill in all fields';
      return;
    }

    this.loading = true;

    this.http.get<User[]>('assets/users.json').subscribe({
      next: (users) => {
        this.loading = false;
        const user = users.find(u => u.email === this.email && u.password === this.password);
        
        if (user) {
          // Store user info
          localStorage.setItem('currentUser', JSON.stringify(user));
          
          // Success animation before navigation
          setTimeout(() => {
            this.router.navigate(['/dashboard']).then(success => {
              console.log('Navigation successful:', success);
            }).catch(error => {
              console.error('Navigation failed:', error);
            });
          }, 500);
          
        } else {
          this.error = 'Invalid email or password 😢';
        }
      },
      error: (err) => {
        this.loading = false;
        this.error = 'Something went wrong! Please try again. ⚠️';
        console.error('Login error:', err);
      }
    });
  }
}