import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';
import { CompanyService, PermissionItem, RoleRecord } from '../../core/services/company.service';
import { PageHeaderComponent } from '../../shared/page-header/page-header.component';
import { PermissionMatrixComponent } from '../../shared/permission-matrix/permission-matrix.component';
import { StatusBadgeComponent } from '../../shared/status-badge/status-badge.component';

@Component({
  selector: 'app-roles',
  standalone: true,
  imports: [CommonModule, PageHeaderComponent, StatusBadgeComponent, PermissionMatrixComponent],
  templateUrl: './roles.component.html',
  styleUrls: ['./roles.component.css']
})
export class RolesComponent implements OnInit {
  public readonly authService = inject(AuthService);
  private readonly companyService = inject(CompanyService);

  roles: RoleRecord[] = [];
  allPermissions: PermissionItem[] = [];
  selectedRole: RoleRecord | null = null;
  selectedPermissionIds: string[] = [];
  isLoading = false;

  ngOnInit(): void {
    this.loadData();
  }

  get filteredPermissions(): PermissionItem[] {
    if (this.authService.isSuperAdmin()) {
      const allowed = new Set(['company', 'dashboard', 'audit', 'log']);
      return this.allPermissions.filter(p => allowed.has((p.module || '').toLowerCase()));
    }
    return this.allPermissions.filter(p => (p.level || '').toUpperCase() === 'COMPANY');
  }

  loadData(): void {
    this.isLoading = true;
    this.companyService.getRoles().subscribe({
      next: res => {
        this.roles = res.data || [];
        if (this.roles.length > 0) {
          this.selectRole(this.roles[0]);
        }
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });

    this.companyService.getPermissions().subscribe({
      next: res => {
        this.allPermissions = res.data || [];
      }
    });
  }

  selectRole(role: RoleRecord): void {
    this.selectedRole = role;
    this.selectedPermissionIds = (role.permissions || []).map(p => p.id);
  }

  onSelectionChange(nextIds: string[]): void {
    this.selectedPermissionIds = nextIds;
  }
}
