import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CompanyRecord, CompanyService } from '../../core/services/company.service';
import { PageHeaderComponent } from '../../shared/page-header/page-header.component';
import { StatusBadgeComponent } from '../../shared/status-badge/status-badge.component';
import { ToastComponent, ToastType } from '../../shared/toast/toast.component';

@Component({
  selector: 'app-companies',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    PageHeaderComponent,
    StatusBadgeComponent,
    ToastComponent
  ],
  templateUrl: './companies.component.html',
  styleUrls: ['./companies.component.css']
})
export class CompaniesComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly companyService = inject(CompanyService);

  companies: CompanyRecord[] = [];
  totalCompanies = 0;
  isLoading = false;
  isSaving = false;

  searchQuery = '';
  statusFilter = '';

  showDrawer = false;
  editingCompany: CompanyRecord | null = null;
  formError = '';

  toastMessage = '';
  toastType: ToastType = 'success';
  showToast = false;

  companyForm: FormGroup = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]],
    code: ['', [Validators.maxLength(50)]],
    email: ['', [Validators.email]],
    phone: ['', [Validators.maxLength(20)]],
    address: [''],
    status: ['ACTIVE', [Validators.required]],
    admin_name: ['', [Validators.required, Validators.minLength(2)]],
    admin_email: ['', [Validators.required, Validators.email]],
    admin_mobile: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
    admin_password: ['', [Validators.required, Validators.minLength(6)]]
  });

  ngOnInit(): void {
    this.loadCompanies();
  }

  get activeCount(): number {
    return this.companies.filter(c => (c.status || 'ACTIVE').toUpperCase() === 'ACTIVE').length;
  }

  get inactiveCount(): number {
    return this.companies.filter(c => (c.status || 'ACTIVE').toUpperCase() === 'INACTIVE').length;
  }

  get f() {
    return this.companyForm.controls;
  }

  onNameInput(nameValue: string): void {
    if (!this.editingCompany) {
      const slug = (nameValue || '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
      this.companyForm.patchValue({ code: slug }, { emitEvent: false });
    }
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
        this.triggerToast(err?.error?.message || 'Unable to load companies.', 'error');
      }
    });
  }

  onSearchChange(val: string): void {
    this.searchQuery = val;
    this.loadCompanies();
  }

  onStatusFilterChange(val: string): void {
    this.statusFilter = val;
    this.loadCompanies();
  }

  clearFilters(): void {
    this.searchQuery = '';
    this.statusFilter = '';
    this.loadCompanies();
  }

  openCreateDrawer(): void {
    this.editingCompany = null;
    this.formError = '';

    this.f['admin_name'].setValidators([Validators.required, Validators.minLength(2)]);
    this.f['admin_email'].setValidators([Validators.required, Validators.email]);
    this.f['admin_mobile'].setValidators([Validators.required, Validators.pattern(/^[0-9]{10}$/)]);
    this.f['admin_password'].setValidators([Validators.required, Validators.minLength(6)]);
    Object.values(this.f).forEach(ctrl => ctrl.updateValueAndValidity());

    this.companyForm.reset({
      name: '',
      code: '',
      email: '',
      phone: '',
      address: '',
      status: 'ACTIVE',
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
      email: company.email || '',
      phone: company.phone || '',
      address: company.address || '',
      status: (company.status || 'ACTIVE').toUpperCase(),
      admin_name: company.admin?.name || '',
      admin_email: company.admin?.email || '',
      admin_mobile: company.admin?.mobile_number || '',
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
      this.formError = 'Please complete all required fields accurately.';
      return;
    }

    const raw = this.companyForm.getRawValue();
    this.isSaving = true;

    if (this.editingCompany) {
      this.companyService.updateCompany(this.editingCompany.id, {
        name: raw.name.trim(),
        code: raw.code?.trim(),
        email: raw.email?.trim(),
        phone: raw.phone?.trim(),
        address: raw.address?.trim(),
        status: raw.status
      }).subscribe({
        next: res => {
          this.isSaving = false;
          this.showDrawer = false;
          this.triggerToast(res.message || 'Company updated successfully.', 'success');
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
        code: raw.code?.trim(),
        email: raw.email?.trim(),
        phone: raw.phone?.trim(),
        address: raw.address?.trim(),
        status: raw.status,
        admin: {
          name: raw.admin_name.trim(),
          email: raw.admin_email.trim().toLowerCase(),
          mobile_number: raw.admin_mobile.trim(),
          password: raw.admin_password
        }
      }).subscribe({
        next: res => {
          this.isSaving = false;
          this.showDrawer = false;
          this.triggerToast(res.message || 'Company and Company Admin provisioned atomically.', 'success');
          this.loadCompanies();
        },
        error: err => {
          this.isSaving = false;
          this.formError = err?.error?.message || 'Atomic transaction rolled back due to validation error.';
        }
      });
    }
  }

  toggleStatus(company: CompanyRecord): void {
    const currentStatus = (company.status || 'ACTIVE').toUpperCase();
    const nextStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';

    this.companyService.updateCompanyStatus(company.id, nextStatus).subscribe({
      next: res => {
        company.status = res.data?.status || nextStatus;
        this.triggerToast(`Company "${company.name}" is now ${company.status}.`, 'success');
      },
      error: err => {
        this.triggerToast(err?.error?.message || 'Unable to change company status.', 'error');
      }
    });
  }

  triggerToast(message: string, type: ToastType): void {
    this.toastMessage = message;
    this.toastType = type;
    this.showToast = true;
    setTimeout(() => {
      this.showToast = false;
    }, 3000);
  }
}
