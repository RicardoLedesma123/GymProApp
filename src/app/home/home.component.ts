import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  templateUrl: './home.component.html',
  imports: [RouterLink],
  styleUrls: ['./home.component.css']
})
export class HomeComponent {

  constructor(private router: Router) {}

  cerrarSesion() {
    // Limpias el token o cualquier dato de sesión
    localStorage.removeItem('token');

    // Rediriges al login
    this.router.navigate(['/login']);
  }
}