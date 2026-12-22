import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FooterComponent } from './components/footer/footer.component';
import { NgxSpinnerComponent } from 'ngx-spinner';
import { AuthService } from './core/services/auth.service';
import { CartService } from './core/services/cart.service';
import { WishlistService } from './core/services/wishlist.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, FooterComponent, NgxSpinnerComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent implements OnInit {
  constructor(private auth: AuthService, private cart: CartService, private wishlist: WishlistService) {}

  ngOnInit(): void {
    // The header badge and the hearts follow the session wherever it changes.
    this.auth.session$.subscribe(() => {
      this.cart.refresh();
      this.wishlist.refresh();
    });
    this.auth.verifyToken();
  }
}
