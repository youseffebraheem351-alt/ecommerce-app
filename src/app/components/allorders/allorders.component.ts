import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { Order } from '../../core/models/api';
import { AuthService } from '../../core/services/auth.service';
import { OrdersService } from '../../core/services/orders.service';

@Component({
  selector: 'app-allorders',
  standalone: true,
  imports: [RouterLink, CurrencyPipe, DatePipe],
  templateUrl: './allorders.component.html',
  styleUrl: './allorders.component.css',
})
export class AllordersComponent implements OnInit {
  orders: Order[] = [];
  loading = true;

  constructor(private ordersService: OrdersService, private auth: AuthService) {}

  ngOnInit(): void {
    const userId = this.auth.userId;
    if (!userId) {
      this.loading = false;
      return;
    }
    this.ordersService.getMyOrders(userId).subscribe({
      next: (res) => {
        this.orders = Array.isArray(res) ? res : [];
        this.loading = false;
      },
      error: () => (this.loading = false),
    });
  }
}
