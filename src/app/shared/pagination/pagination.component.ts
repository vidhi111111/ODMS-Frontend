import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="pagination-bar" *ngIf="total > 0">
      <span>Showing {{ startItem }}–{{ endItem }} of {{ total }}</span>
      <div class="pagination-controls">
        <button class="page-number" [disabled]="page <= 1" (click)="changePage(page - 1)">‹</button>
        <button
          *ngFor="let p of pages"
          class="page-number"
          [class.active]="p === page"
          (click)="changePage(p)">
          {{ p }}
        </button>
        <button class="page-number" [disabled]="page >= totalPages" (click)="changePage(page + 1)">›</button>
      </div>
    </div>
  `,
  styles: [`
    .pagination-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
      padding: 14px 20px;
      border-top: 1px solid #e2e8f0;
      font-size: 12.5px;
      color: #64748b;
    }
    .pagination-controls { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
    .page-number {
      min-width: 34px;
      min-height: 34px;
      padding: 4px 9px;
      border: 1px solid #cbd5e1;
      background: #fff;
      color: #163758;
      border-radius: 8px;
      font-family: var(--font-header);
      font-weight: 600;
      font-size: 12.5px;
      cursor: pointer;
    }
    .page-number.active {
      background: #DC1D47;
      color: #fff;
      border-color: #DC1D47;
    }
  `]
})
export class PaginationComponent {
  @Input() page = 1;
  @Input() pageSize = 10;
  @Input() total = 0;
  @Output() pageChange = new EventEmitter<number>();

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.total / this.pageSize));
  }

  get startItem(): number {
    return this.total === 0 ? 0 : (this.page - 1) * this.pageSize + 1;
  }

  get endItem(): number {
    return Math.min(this.page * this.pageSize, this.total);
  }

  get pages(): number[] {
    const count = this.totalPages;
    return Array.from({ length: count }, (_, idx) => idx + 1);
  }

  changePage(next: number): void {
    if (next >= 1 && next <= this.totalPages && next !== this.page) {
      this.pageChange.emit(next);
    }
  }
}
