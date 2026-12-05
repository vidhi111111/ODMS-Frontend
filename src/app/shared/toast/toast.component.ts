import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-toast-stack',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-stack">
      <div
        *ngFor="let item of toastService.toasts()"
        class="toast-card"
        [ngClass]="'toast-' + item.type">
        <span>{{ item.message }}</span>
        <button type="button" (click)="toastService.dismiss(item.id)">×</button>
      </div>
    </div>
  `,
  styles: [`
    .toast-stack {
      position: fixed;
      top: 82px;
      right: 22px;
      z-index: 3000;
      display: flex;
      flex-direction: column;
      gap: 8px;
      max-width: 360px;
    }
    .toast-card {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 12px 15px;
      border-radius: 10px;
      background: #fff;
      border-left: 4px solid #163758;
      box-shadow: var(--shadow-lg);
      font-size: 12.5px;
      font-weight: 500;
    }
    .toast-card button {
      border: none;
      background: none;
      cursor: pointer;
      font-size: 17px;
      color: #64748b;
    }
    .toast-success { border-left-color: #128346; }
    .toast-error { border-left-color: #DC1D47; }
    .toast-warning { border-left-color: #a65a00; }
  `]
})
export class ToastStackComponent {
  public readonly toastService = inject(ToastService);
}
