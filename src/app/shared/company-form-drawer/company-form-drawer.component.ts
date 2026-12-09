import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CompanyRecord, CreateCompanyPayload, UpdateCompanyPayload } from '../../core/services/company.service';
import { MOBILE_REGEX, getControlError, isControlInvalid } from '../../core/utils/form-helpers';

export interface CompanyFormSubmitEvent {
  mode: 'create' | 'edit';
  companyId?: string;
  createPayload?: CreateCompanyPayload;
  updatePayload?: UpdateCompanyPayload;
}

@Component({
  selector: 'app-company-form-drawer',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './company-form-drawer.component.html',
  styleUrls: ['./company-form-drawer.component.css']
})
export class CompanyFormDrawerComponent implements OnChanges {
  @Input() open = false;
  @Input() company: CompanyRecord | null = null;
  @Input() saving = false;
  @Input() errorMessage = '';

  @Output() closed = new EventEmitter<void>();
  @Output() submitted = new EventEmitter<CompanyFormSubmitEvent>();

  readonly isInvalid = isControlInvalid;
  readonly getError = getControlError;

  companyForm = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(2), Validators.maxLength(120)] }),
    code: new FormControl('', { nonNullable: true }),
    address: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(2)] }),
    admin_name: new FormControl('', { nonNullable: true }),
    admin_email: new FormControl('', { nonNullable: true }),
    admin_mobile: new FormControl('', { nonNullable: true }),
    admin_password: new FormControl('', { nonNullable: true })
  });

  get f() {
    return this.companyForm.controls;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['open'] && this.open) {
      this.syncFormMode();
    }
  }

  private syncFormMode(): void {
    if (this.company) {
      this.f.admin_name.clearValidators();
      this.f.admin_email.clearValidators();
      this.f.admin_mobile.clearValidators();
      this.f.admin_password.clearValidators();
      Object.values(this.f).forEach(c => c.updateValueAndValidity());
      this.companyForm.reset({
        name: this.company.name || '',
        code: this.company.code || '',
        address: this.company.address || '',
        admin_name: '',
        admin_email: '',
        admin_mobile: '',
        admin_password: ''
      });
    } else {
      this.f.admin_name.setValidators([Validators.required, Validators.minLength(2), Validators.maxLength(55)]);
      this.f.admin_email.setValidators([Validators.required, Validators.email]);
      this.f.admin_mobile.setValidators([Validators.required, Validators.pattern(MOBILE_REGEX)]);
      this.f.admin_password.setValidators([Validators.required, Validators.minLength(6), Validators.maxLength(128)]);
      Object.values(this.f).forEach(c => c.updateValueAndValidity());
      this.companyForm.reset({
        name: '',
        code: '',
        address: '',
        admin_name: '',
        admin_email: '',
        admin_mobile: '',
        admin_password: ''
      });
    }
  }

  onClose(): void {
    if (!this.saving) {
      this.closed.emit();
    }
  }

  onSubmit(): void {
    this.companyForm.markAllAsTouched();
    if (this.companyForm.invalid || this.saving) return;

    const raw = this.companyForm.getRawValue();
    if (this.company) {
      this.submitted.emit({
        mode: 'edit',
        companyId: this.company.id,
        updatePayload: {
          name: raw.name.trim(),
          address: raw.address.trim()
        }
      });
    } else {
      this.submitted.emit({
        mode: 'create',
        createPayload: {
          name: raw.name.trim(),
          address: raw.address.trim(),
          is_active: true,
          admin_name: raw.admin_name.trim(),
          admin_email: raw.admin_email.trim().toLowerCase(),
          admin_mobile: raw.admin_mobile.trim(),
          admin_password: raw.admin_password
        }
      });
    }
  }
}
