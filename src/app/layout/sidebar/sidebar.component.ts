import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { PermissionService } from '../../core/services/permission.service';

export interface NavMenuItem {
  label: string;
  route: string;
  icon: 'dashboard' | 'company' | 'outlet' | 'users' | 'rider' | 'shield' | 'audit';
  permission?: string;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent {
  private readonly permissionService = inject(PermissionService);

  @Input() heading = 'MENU';
  @Input() items: NavMenuItem[] = [];
  @Input() collapsed = false;
  @Input() mobileOpen = false;
  @Input() footerTitle = '';
  @Input() footerText = '';
  @Output() closeMobile = new EventEmitter<void>();

  get visibleItems(): NavMenuItem[] {
    return this.items.filter(item => !item.permission || this.permissionService.has(item.permission));
  }

  onNavigate(): void {
    if (window.innerWidth <= 900) {
      this.closeMobile.emit();
    }
  }
}
