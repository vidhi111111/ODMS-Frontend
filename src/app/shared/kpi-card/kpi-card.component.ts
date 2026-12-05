import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-kpi-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="summary-card" [ngClass]="variant + '-card'">
      <div class="card-left">
        <div class="card-icon-wrap">
          <ng-content select="[kpi-icon]"></ng-content>
        </div>
        <div>
          <span class="summary-value">{{ value }}</span>
          <span class="summary-label">{{ label }}</span>
        </div>
      </div>
      <div *ngIf="subLabel" class="summary-subpill">{{ subLabel }}</div>
    </div>
  `,
  styles: [`
    .summary-card {
      min-height: 120px;
      padding: 20px 22px;
      border-radius: 14px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      color: #fff;
      box-shadow: 0 4px 16px rgba(22, 55, 88, 0.1);
      position: relative;
      overflow: hidden;
      transition: transform 0.2s ease;
    }
    .summary-card::before {
      content: '';
      position: absolute;
      top: -45%;
      right: -18%;
      width: 140px;
      height: 140px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.08);
    }
    .summary-card:hover { transform: translateY(-4px); }
    .blue-card { background: linear-gradient(135deg, #163758 0%, #1e456d 100%); }
    .green-card { background: linear-gradient(135deg, #0f766e 0%, #128346 100%); }
    .red-card { background: linear-gradient(135deg, #DC1D47 0%, #ea2e57 100%); }
    .slate-card { background: linear-gradient(135deg, #334155 0%, #475569 100%); }
    .card-left { display: flex; align-items: center; gap: 14px; z-index: 1; }
    .card-icon-wrap {
      width: 46px;
      height: 46px;
      border-radius: 12px;
      background: rgba(255, 255, 255, 0.16);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .summary-value {
      display: block;
      font-size: 30px;
      line-height: 1.1;
      font-weight: 700;
      font-family: var(--font-header);
    }
    .summary-label {
      display: block;
      font-size: 12.5px;
      opacity: 0.92;
      margin-top: 3px;
    }
    .summary-subpill {
      padding: 4px 10px;
      border-radius: 20px;
      background: rgba(255, 255, 255, 0.16);
      font-size: 11px;
      font-weight: 700;
      font-family: var(--font-header);
      z-index: 1;
    }
  `]
})
export class KpiCardComponent {
  @Input() label = '';
  @Input() value: string | number = 0;
  @Input() variant: 'blue' | 'green' | 'red' | 'slate' = 'blue';
  @Input() subLabel = '';
}
