import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './status-badge.component.html',
  styleUrls: ['./status-badge.component.css']
})
export class StatusBadgeComponent {
  @Input() status: string | boolean = '';
  @Input() variant: 'auto' | 'scope' | 'category' = 'auto';

  get displayLabel(): string {
    if (typeof this.status === 'boolean') {
      return this.status ? 'ACTIVE' : 'INACTIVE';
    }
    return String(this.status || '');
  }

  get badgeClass(): string {
    if (this.variant === 'scope') return 'badge-scope';
    if (this.variant === 'category') return 'badge-category';
    const val = this.displayLabel.toUpperCase();
    if (['ACTIVE', 'AVAILABLE', 'SUCCESS', 'OPEN', 'COMPLETED'].includes(val)) return 'badge-active';
    if (['INACTIVE', 'UNAVAILABLE', 'FAILED'].includes(val)) return 'badge-inactive';
    if (['BUSY', 'PENDING', 'IN PROGRESS'].includes(val)) return 'badge-busy';
    if (['OUTLET_LINKED', 'CUSTOM', 'OUTLET'].includes(val)) return 'badge-category';
    return 'badge-scope';
  }
}
