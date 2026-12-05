import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterModule } from '@angular/router';

export interface NavMenuItem {
  label: string;
  route: string;
  icon: 'dashboard' | 'company' | 'outlet' | 'users' | 'rider' | 'shield' | 'audit';
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="sidebar-overlay" [class.show]="mobileOpen" (click)="closeMobile.emit()"></div>
    <aside class="sidebar" [class.sidebar-collapsed]="collapsed" [class.sidebar-open]="mobileOpen">
      <div>
        <div class="sidebar-heading">{{ heading }}</div>
        <nav class="sidebar-menu">
          <a
            *ngFor="let item of items"
            [routerLink]="item.route"
            routerLinkActive="active"
            (click)="onNavigate()">
            <span class="nav-icon" [ngSwitch]="item.icon">
              <svg *ngSwitchCase="'dashboard'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
              <svg *ngSwitchCase="'company'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18"/><path d="M5 21V7l8-4v18"/><path d="M19 21V11l-6-4"/></svg>
              <svg *ngSwitchCase="'outlet'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
              <svg *ngSwitchCase="'users'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
              <svg *ngSwitchCase="'rider'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18.5" cy="17.5" r="3.5"/><circle cx="5.5" cy="17.5" r="3.5"/><path d="M12 17.5V14l-3-3 4-3 2 3h2"/></svg>
              <svg *ngSwitchCase="'shield'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              <svg *ngSwitchCase="'audit'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
            </span>
            <span class="nav-text">{{ item.label }}</span>
          </a>
        </nav>
      </div>
      <div class="sidebar-footer" *ngIf="footerText">
        <strong>{{ footerTitle }}</strong>
        <span>{{ footerText }}</span>
      </div>
    </aside>
  `,
  styles: [`
    .sidebar-overlay { display: none; }
    .sidebar {
      width: 250px;
      background: #163758;
      position: fixed;
      top: 70px;
      bottom: 0;
      left: 0;
      padding: 20px 12px 16px;
      z-index: 900;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      transition: width 0.22s ease, transform 0.22s ease;
    }
    .sidebar.sidebar-collapsed { width: 74px; padding: 20px 8px 16px; }
    .sidebar-heading {
      padding: 0 12px 12px;
      color: rgba(255, 255, 255, 0.45);
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 1.2px;
      font-family: var(--font-header);
      text-transform: uppercase;
    }
    .sidebar-menu { display: flex; flex-direction: column; gap: 6px; }
    .sidebar-menu a {
      display: flex;
      align-items: center;
      gap: 12px;
      min-height: 46px;
      padding: 0 14px;
      color: #e2e8f0;
      text-decoration: none;
      border-radius: 9px;
      font-size: 13.5px;
      font-weight: 500;
      transition: all 0.18s;
    }
    .sidebar-menu a:hover { background: rgba(255, 255, 255, 0.1); color: #fff; }
    .sidebar-menu a.active {
      background: #DC1D47;
      color: #fff;
      font-weight: 600;
      box-shadow: 0 4px 14px rgba(220, 29, 71, 0.35);
    }
    .nav-icon {
      width: 20px;
      height: 20px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .nav-icon svg { width: 19px; height: 19px; }
    .sidebar-footer {
      padding: 12px;
      border-radius: 10px;
      background: rgba(255, 255, 255, 0.06);
      color: rgba(255, 255, 255, 0.75);
      font-size: 11px;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .sidebar-footer strong { color: #fff; font-family: var(--font-header); }
    .sidebar.sidebar-collapsed .nav-text,
    .sidebar.sidebar-collapsed .sidebar-heading,
    .sidebar.sidebar-collapsed .sidebar-footer { display: none; }
    .sidebar.sidebar-collapsed .sidebar-menu a { justify-content: center; padding: 0; }
    @media (max-width: 900px) {
      .sidebar { transform: translateX(-100%); width: 250px !important; }
      .sidebar.sidebar-open { transform: translateX(0); }
      .sidebar-overlay.show {
        display: block;
        position: fixed;
        inset: 70px 0 0 0;
        background: rgba(22, 55, 88, 0.45);
        z-index: 850;
      }
    }
  `]
})
export class SidebarComponent {
  @Input() heading = 'MENU';
  @Input() items: NavMenuItem[] = [];
  @Input() collapsed = false;
  @Input() mobileOpen = false;
  @Input() footerTitle = '';
  @Input() footerText = '';
  @Output() closeMobile = new EventEmitter<void>();

  onNavigate(): void {
    if (window.innerWidth <= 900) {
      this.closeMobile.emit();
    }
  }
}
