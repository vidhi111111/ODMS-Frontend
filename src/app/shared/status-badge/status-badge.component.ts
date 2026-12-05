import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="status-badge" [ngClass]="badgeClass">{{ displayLabel }}</span>
  `,
  styles: [`
    .status-badge {
      display: inline-flex;
      align-items: center;
      padding: 5px 10px;
      border-radius: 20px;
      font-size: 10.5px;
      font-weight: 700;
      font-family: var(--font-header);
      text-transform: uppercase;
      white-space: nowrap;
    }
    .badge-active { color: #128346; background: #dcfce8; }
    .badge-inactive { color: #c52d35; background: #ffe0e2; }
    .badge-busy { color: #a65a00; background: #fff1c5; }
    .badge-scope { color: #163758; background: #eef4fb; }
    .badge-category { color: #DC1D47; background: #fde8ed; }
  `]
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
