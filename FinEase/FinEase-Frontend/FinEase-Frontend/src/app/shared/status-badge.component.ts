import { Component, Input } from '@angular/core';
import { NgClass } from '@angular/common';

@Component({
  selector: 'app-status',
  standalone: true,
  imports: [NgClass],
  template: `<span class="badge rounded-pill" [ngClass]="cls">{{ status }}</span>`
})
export class StatusBadgeComponent {
  @Input() status = '';
  get cls(): string {
    switch (this.status) {
      case 'APPROVED': case 'PAID': case 'ACTIVE': return 'bg-success';
      case 'REJECTED': case 'OVERDUE': return 'bg-danger';
      case 'PENDING': return 'bg-warning text-dark';
      case 'UPCOMING': return 'bg-info text-dark';
      default: return 'bg-secondary';
    }
  }
}
