import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CompanyRecord, CompanyService } from '../../core/services/company.service';
import { PermissionService } from '../../core/services/permission.service';
import { ToastService } from '../../core/services/toast.service';
import { PageHeaderComponent } from '../../shared/page-header/page-header.component';
import { StatusBadgeComponent } from '../../shared/status-badge/status-badge.component';
import { ToggleSwitchComponent } from '../../shared/toggle-switch/toggle-switch.component';

@Component({
  selector: 'app-companies',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    PageHeaderComponent,
    StatusBadgeComponent,
    ToggleSwitchComponent
  ],
  templateUrl: './companies.component.html',
  styleUrls: ['./companies.component.css']
})
export class CompaniesComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly companyService = inject(CompanyService);
  private readonly toast = inject(ToastService);
  public readonly permissionService = inject(PermissionService);

  companies: CompanyRecord[] = [];
  totalCompanies = 0;
  isLoading = false;
  isSaving = false;

  searchQuery = '';
  statusFilter: 'ALL' | 'ACTIVE' | 'INACTIVE' = 'ALL';

  showDrawer = false;
  editingCompany: CompanyRecord | null = null;
  formError = '';

  companyForm: FormGroup = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]],
    code: ['', [Validators.maxLength(50)]],
    address: [''],
    is_active: [true],
    admin_name: ['', [Validators.required, Validators.minLength(2)]],
    admin_email: ['', [Validators.required, Validators.email]],
    admin_mobile: ['', [Validators.required, Validators.minLength(8)]],
    admin_password: ['', [Validators.required, Validators.minLength(6)]]
  });

  ngOnInit(): void {
    this.loadCompanies();
  }

  get f() {
    return this.companyForm.controls;
  }

  loadCompanies(): void {
    this.isLoading = true;
    this.companyService.getCompanies({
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

  onSearchChange(val: string): void {
    this.searchQuery = val;
    this.loadCompanies();
  }

  onStatusFilterChange(val: string): void {
    this.statusFilter = (val as 'ALL' | 'ACTIVE' | 'INACTIVE') || 'ALL';
    this.loadCompanies();
  }

  openCreateDrawer(): void {
    this.editingCompany = null;
    this.formError = '';
    this.f['admin_name'].setValidators([Validators.required, Validators.minLength(2)]);
    this.f['admin_email'].setValidators([Validators.required, Validators.email]);
    this.f['admin_mobile'].setValidators([Validators.required, Validators.minLength(8)]);
    this.f['admin_password'].setValidators([Validators.required, Validators.minLength(6)]);
    Object.values(this.f).forEach(ctrl => ctrl.updateValueAndValidity());

    this.companyForm.reset({
      name: '',
      code: '',
      address: '',
      is_active: true,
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
    this.f['admin_name'].clearValidators();
    this.f['admin_email'].clearValidators();
    this.f['admin_mobile'].clearValidators();
    this.f['admin_password'].clearValidators();
    Object.values(this.f).forEach(ctrl => ctrl.updateValueAndValidity());

    this.companyForm.reset({
      name: company.name || '',
      code: company.code || '',
      address: company.address || '',
      is_active: company.is_active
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
      this.formError = 'Please complete all required fields.';
      return;
    }

    const raw = this.companyForm.getRawValue();
    this.isSaving = true;

    if (this.editingCompany) {
      this.companyService.updateCompany(this.editingCompany.id, {
        name: raw.name.trim(),
        address: raw.address?.trim()
      }).subscribe({
        next: res => {
          this.isSaving = false;
          this.showDrawer = false;
          this.toast.show(res.message || 'Company updated.', 'success');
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
        code: raw.code?.trim() || undefined,
        address: raw.address?.trim() || '',
        is_active: true,
        admin_name: raw.admin_name.trim(),
        admin_email: raw.admin_email.trim().toLowerCase(),
        admin_mobile: raw.admin_mobile.trim(),
        admin_password: raw.admin_password
      }).subscribe({
        next: res => {
          this.isSaving = false;
          this.showDrawer = false;
          this.toast.show(res.message || 'Company and initial admin created.', 'success');
          this.loadCompanies();
        },
        error: err => {
          this.isSaving = false;
          this.formError = err?.error?.message || 'Company creation rolled back.';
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
