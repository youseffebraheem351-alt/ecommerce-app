import { CommonModule, DOCUMENT } from '@angular/common';
import { Component, HostListener, Inject, OnDestroy, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CartService } from '../../core/servies4/cart.service';
import { Subscription } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { ThemeService } from '../../core/services/theme.service';

@Component({
  selector: 'app-nav-main',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  templateUrl: './nav-main.component.html',
  styleUrl: './nav-main.component.css'
})
export class NavMainComponent implements OnInit, OnDestroy {
  isDrawerOpen = false;
  cartcount: number = 0;

  subID!: Subscription;
  private bodyOverflowBeforeDrawer = '';

  constructor(
    private _Router: Router,
    private _CartService: CartService,
    public auth: AuthService,
    public theme: ThemeService,
    @Inject(DOCUMENT) private _Document: Document
  ) { }

  ngOnInit(): void {

    // Guests may browse the shop, so the cart is only fetched for a signed-in user.
    if (this.auth.isLoggedIn) {
      this._CartService.getUserCarts().subscribe({
        next: (res) => {
          this.cartcount = res.numOfCartItems
        },


      });
    }

    this.subID = this._CartService.cartcount.subscribe({
      next: (value) => { console.log(value);
        this.cartcount = value
      }
    })
  }

  openDrawer(): void {
    if (this.isDrawerOpen) return;
    this.isDrawerOpen = true;
    this.lockPageScroll();
  }

  closeDrawer(): void {
    if (!this.isDrawerOpen) return;
    this.isDrawerOpen = false;
    this.unlockPageScroll();
  }

  /** Closes the drawer when the route inside it changes. */
  onDrawerNavigate(): void {
    this.closeDrawer();
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    this.closeDrawer();
  }

  logout(): void {
    this.auth.logout();
    this.closeDrawer();
    this._Router.navigate(['login'])
  }

  ngOnDestroy(): void {
    this.subID?.unsubscribe()
    this.unlockPageScroll()
  }

  /** Freezes the page behind the drawer, and always gives it back. */
  private lockPageScroll(): void {
    const body = this._Document?.body;
    if (!body) return;
    this.bodyOverflowBeforeDrawer = body.style.overflow;
    body.style.overflow = 'hidden';
  }

  private unlockPageScroll(): void {
    const body = this._Document?.body;
    if (!body) return;
    body.style.overflow = this.bodyOverflowBeforeDrawer || '';
    this.bodyOverflowBeforeDrawer = '';
  }
}
