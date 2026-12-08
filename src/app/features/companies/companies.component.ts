import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { CompanyRecord, CompanyService } from '../../core/services/company.service';
import { PermissionService } from '../../core/services/permission.service';
import { ToastService } from '../../core/services/toast.service';
import { PageHeaderComponent } from '../../shared/page-header/page-header.component';
import { PaginationComponent } from '../../shared/pagination/pagination.component';
import { StatusBadgeComponent } from '../../shared/status-badge/status-badge.component';
import { ToggleSwitchComponent } from '../../shared/toggle-switch/toggle-switch.component';

@Component({
  selector: 'app-companies',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    PageHeaderComponent,
    PaginationComponent,
    StatusBadgeComponent,
    ToggleSwitchComponent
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

  companyForm = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(2), Validators.maxLength(120)] }),
    code: new FormControl('', { nonNullable: true }),
    address: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(2)] }),
    admin_name: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(2), Validators.maxLength(55)] }),
    admin_email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    admin_mobile: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/^\d{10}$/)] }),
    admin_password: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(6), Validators.maxLength(128)] })
  });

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

  get f() {
    return this.companyForm.controls;
  }

  isFieldInvalid(name: keyof typeof this.companyForm.controls): boolean {
    const ctrl = this.companyForm.controls[name];
    return !!(ctrl && ctrl.invalid && (ctrl.dirty || ctrl.touched));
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

    this.f.admin_name.setValidators([Validators.required, Validators.minLength(2), Validators.maxLength(55)]);
    this.f.admin_email.setValidators([Validators.required, Validators.email]);
    this.f.admin_mobile.setValidators([Validators.required, Validators.pattern(/^\d{10}$/)]);
    this.f.admin_password.setValidators([Validators.required, Validators.minLength(6), Validators.maxLength(128)]);
    Object.values(this.f).forEach(ctrl => ctrl.updateValueAndValidity());

    this.companyForm.reset({
      name: '',
      code: '',
      address: '',
      admin_name: '',
      admin_email: '',
      admin_mobile: '',
      admin_password: ''
    });
    this.showDrawer = true;
  }

  openEditDrawer(company: CompanyRecord): void {
    this.editingCompany = company;
    this.formError = '';

    this.f.admin_name.clearValidators();
    this.f.admin_email.clearValidators();
    this.f.admin_mobile.clearValidators();
    this.f.admin_password.clearValidators();
    Object.values(this.f).forEach(ctrl => ctrl.updateValueAndValidity());

    this.companyForm.reset({
      name: company.name || '',
      code: company.code || '',
      address: company.address || '',
      admin_name: '',
      admin_email: '',
      admin_mobile: '',
      admin_password: ''
    });
    this.showDrawer = true;
  }

  closeDrawer(): void {
    if (this.isSaving) return;
    this.showDrawer = false;
    this.editingCompany = null;
    this.formError = '';
  }

  saveCompany(): void {
    this.companyForm.markAllAsTouched();
    this.formError = '';

    if (this.companyForm.invalid) {
      this.formError = 'Please fix the highlighted fields before saving.';
      return;
    }

    const raw = this.companyForm.getRawValue();
    this.isSaving = true;

    if (this.editingCompany) {
      this.companyService.updateCompany(this.editingCompany.id, {
        name: raw.name.trim(),
        address: raw.address.trim()
      }).subscribe({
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
    } else {
      this.companyService.createCompany({
        name: raw.name.trim(),
        address: raw.address.trim(),
        is_active: true,
        admin_name: raw.admin_name.trim(),
        admin_email: raw.admin_email.trim().toLowerCase(),
        admin_mobile: raw.admin_mobile.trim(),
        admin_password: raw.admin_password
      }).subscribe({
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
