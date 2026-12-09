import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { CompanyRecord, CompanyService } from '../../core/services/company.service';
import { PermissionService } from '../../core/services/permission.service';
import { ToastService } from '../../core/services/toast.service';
import {
  CompanyFormDrawerComponent,
  CompanyFormSubmitEvent
} from '../../shared/company-form-drawer/company-form-drawer.component';
import { PageHeaderComponent } from '../../shared/page-header/page-header.component';
import { PaginationComponent } from '../../shared/pagination/pagination.component';
import { StatusBadgeComponent } from '../../shared/status-badge/status-badge.component';
import { ToggleSwitchComponent } from '../../shared/toggle-switch/toggle-switch.component';

@Component({
  selector: 'app-companies',
  standalone: true,
  imports: [
    CommonModule,
    PageHeaderComponent,
    PaginationComponent,
    StatusBadgeComponent,
    ToggleSwitchComponent,
    CompanyFormDrawerComponent
  ],
  templateUrl: './companies.component.html',
  styleUrls: ['./companies.component.css']
})
export class CompaniesComponent implements OnInit {
  private readonly companyService = inject(CompanyService);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  public readonly permissionService = inject(PermissionService);

  companies: CompanyRecord[] = [];
  totalCompanies = 0;
  currentPage = 1;
  pageSize = 10;

  isLoading = false;
  isSaving = false;

  searchQuery = '';
  statusFilter: 'ALL' | 'ACTIVE' | 'INACTIVE' = 'ALL';
  private readonly search$ = new Subject<string>();

  showDrawer = false;
  editingCompany: CompanyRecord | null = null;
  viewingCompany: CompanyRecord | null = null;
  formError = '';

  ngOnInit(): void {
    this.search$
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe(term => {
        this.searchQuery = term.trim();
        this.currentPage = 1;
        this.loadCompanies();
      });

    this.loadCompanies();
  }

  loadCompanies(): void {
    this.isLoading = true;
    this.companyService.getCompanies({
      page: this.currentPage,
      limit: this.pageSize,
      search: this.searchQuery,
      status: this.statusFilter
    }).subscribe({
      next: res => {
        this.companies = res.data || [];
        this.totalCompanies = res.total ?? this.companies.length;
        this.isLoading = false;
      },
      error: err => {
        this.isLoading = false;
        this.toast.show(err?.error?.message || 'Unable to load companies.', 'error');
      }
    });
  }

  onSearchInput(val: string): void {
    this.search$.next(val);
  }

  onStatusFilterChange(val: string): void {
    this.statusFilter = (val as 'ALL' | 'ACTIVE' | 'INACTIVE') || 'ALL';
    this.currentPage = 1;
    this.loadCompanies();
  }

  clearFilters(): void {
    this.searchQuery = '';
    this.statusFilter = 'ALL';
    this.currentPage = 1;
    this.loadCompanies();
  }

  onPageChange(nextPage: number): void {
    this.currentPage = nextPage;
    this.loadCompanies();
  }

  openViewModal(company: CompanyRecord): void {
    this.viewingCompany = company;
  }

  closeViewModal(): void {
    this.viewingCompany = null;
  }

  openCreateDrawer(): void {
    this.editingCompany = null;
    this.formError = '';
    this.showDrawer = true;
  }

  openEditDrawer(company: CompanyRecord): void {
    this.editingCompany = company;
    this.formError = '';
    this.showDrawer = true;
  }

  closeDrawer(): void {
    this.showDrawer = false;
    this.editingCompany = null;
    this.formError = '';
  }

  handleFormSubmit(event: CompanyFormSubmitEvent): void {
    this.formError = '';
    this.isSaving = true;

    if (event.mode === 'edit' && event.companyId && event.updatePayload) {
      this.companyService.updateCompany(event.companyId, event.updatePayload).subscribe({
        next: res => {
          this.isSaving = false;
          this.showDrawer = false;
          this.toast.show(res.message || 'Company updated successfully.', 'success');
          this.loadCompanies();
        },
        error: err => {
          this.isSaving = false;
          this.formError = err?.error?.message || 'Failed to update company.';
        }
      });
    } else if (event.mode === 'create' && event.createPayload) {
      this.companyService.createCompany(event.createPayload).subscribe({
        next: res => {
          this.isSaving = false;
          this.showDrawer = false;
          this.toast.show(res.message || 'Company and initial Company Admin created.', 'success');
          this.currentPage = 1;
          this.loadCompanies();
        },
        error: err => {
          this.isSaving = false;
          this.formError = err?.error?.message || 'Company creation failed and was rolled back.';
        }
      });
    }
  }

  toggleStatus(company: CompanyRecord): void {
    const nextActive = !company.is_active;
    this.companyService.updateCompanyStatus(company.id, nextActive).subscribe({
      next: res => {
        company.is_active = res.data?.is_active ?? nextActive;
        this.toast.show(`Company "${company.name}" is now ${company.is_active ? 'Active' : 'Inactive'}.`, 'success');
      },
      error: err => {
        this.toast.show(err?.error?.message || 'Unable to change company status.', 'error');
      }
    });
  }
}
