import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

@Component({
  selector: 'app-order-success',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './order-success.component.html',
  styleUrl: './order-success.component.css',
})
export class OrderSuccessComponent implements OnInit {
  reference = '';
  isCard = false;

  constructor(private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.reference = this.route.snapshot.paramMap.get('id') ?? '';
    this.isCard = this.reference === 'card';
  }
}
