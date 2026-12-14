import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CartService } from '../../core/servies4/cart.service';
import { Subscription } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';


@Component({
  selector: 'app-nav-main',
  standalone: true,
  imports: [RouterLink , RouterLinkActive ,CommonModule],
  templateUrl: './nav-main.component.html',
  styleUrl: './nav-main.component.css'
})
export class NavMainComponent implements OnInit , OnDestroy{
  constructor(private _Router:Router ,private _CartService:CartService , public auth: AuthService )
  {}
  isMenuOpen = false;
  cartcount:number=0
  
  
  

  subID!:Subscription

ngOnInit(): void {
  

  


  // Guests may browse the shop, so the cart is only fetched for a signed-in user.
  if (this.auth.isLoggedIn) {
    this._CartService.getUserCarts().subscribe({
    next:(res)=>{
      this.cartcount=res.numOfCartItems
    },
    
    
    });
  }





  this.subID =  this._CartService.cartcount.subscribe({
    next:(value)=>{console.log(value);
      this.cartcount=value
    }
  })
}

  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;
  }

  logout():void{
    this.auth.logout();
    
      this._Router.navigate(['login'])
    
  }

  ngOnDestroy(): void {
    this.subID?.unsubscribe()
  }

 



}
