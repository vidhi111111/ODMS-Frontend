import { Injectable, inject } from '@angular/core';
import { HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

export interface CompanyAdminSummary {
  id: string;
  name: string;
  email: string;
  mobile_number: string;
}

export interface CompanyRecord {
  id: string;
  name: string;
  code: string;
  address: string;
  is_active: boolean;
  created_by?: string | null;
  created_on?: string;
  updated_on?: string;
  admin?: CompanyAdminSummary | null;
}

export interface CreateCompanyPayload {
  name: string;
  code?: string;
  address: string;
  is_active?: boolean;
  admin_name: string;
  admin_email: string;
  admin_mobile: string;
  admin_password: string;
}

export interface UpdateCompanyPayload {
  name?: string;
  address?: string;
  is_active?: boolean;
}

export interface MonthlyTrendItem {
  month: number;
  label: string;
  count: number;
}

export interface CompanyStatsData {
  total: number;
  active: number;
  inactive: number;
  current_month: {
    label: string;
    month: number;
    year: number;
    count: number;
  };
  selected_year: number;
  available_years: number[];
  monthly_trend: MonthlyTrendItem[];
}

export interface AuditLogRecord {
  id: string;
  actor_name?: string;
  actor_email?: string;
  actor_role?: string;
  level: string;
  company_id?: string | null;
  module: string;
  action: string;
  http_method?: string;
  endpoint?: string;
  outcome: string;
  http_status: number;
  message: string;
  payload?: unknown;
  created_on: string;
}

export interface PermissionItem {
  id: string;
  name: string;
  description?: string;
  module: string;
  action: string;
  level: string;
}

export interface RoleRecord {
  id: string;
  name: string;
  description?: string;
  scope: string;
  is_system: boolean;
  permissions: PermissionItem[];
}

export interface CompanyUserRecord {
  id: string;
  name: string;
  email: string;
  mobile_number: string;
  active: boolean;
  created_on?: string;
  roles: { id: string; name: string; scope: string; is_system: boolean }[];
}

@Injectable({
  providedIn: 'root'
})
export class CompanyService {
  private readonly api = inject(ApiService);

  getCompanies(query: {
    page?: number;
    limit?: number;
    search?: string;
    status?: 'ALL' | 'ACTIVE' | 'INACTIVE';
  } = {}): Observable<{ success: boolean; data: CompanyRecord[]; total: number }> {
    let params = new HttpParams()
      .set('__page', String(query.page || 1))
      .set('__limit', String(query.limit || 10));

    if (query.search?.trim()) {
      params = params.set('search', query.search.trim());
    }
    if (query.status && query.status !== 'ALL') {
      params = params.set('is_active', query.status === 'ACTIVE' ? 'true' : 'false');
    }

    return this.api.get<{ success: boolean; data: CompanyRecord[]; total: number }>('/companies', params);
  }

  getCompanyById(id: string): Observable<{ success: boolean; data: CompanyRecord }> {
    return this.api.get<{ success: boolean; data: CompanyRecord }>(`/companies/${id}`);
  }

  createCompany(payload: CreateCompanyPayload): Observable<{ success: boolean; message: string; data: CompanyRecord[] }> {
    return this.api.post<{ success: boolean; message: string; data: CompanyRecord[] }>('/companies', payload);
  }

  updateCompany(id: string, payload: UpdateCompanyPayload): Observable<{ success: boolean; message: string; data: CompanyRecord }> {
    return this.api.put<{ success: boolean; message: string; data: CompanyRecord }>(`/companies/${id}`, payload);
  }

  updateCompanyStatus(id: string, is_active: boolean): Observable<{ success: boolean; message: string; data: CompanyRecord }> {
    return this.api.put<{ success: boolean; message: string; data: CompanyRecord }>(`/companies/${id}`, { is_active });
  }

  getCompanyStats(year?: number): Observable<{ success: boolean; data: CompanyStatsData }> {
    let params = new HttpParams();
    if (year) {
      params = params.set('year', String(year));
    }
    return this.api.get<{ success: boolean; data: CompanyStatsData }>('/companies/stats', params);
  }

  getAuditLogs(page = 1, limit = 15): Observable<{ success: boolean; data: AuditLogRecord[]; total: number }> {
    const params = new HttpParams()
      .set('__page', String(page))
      .set('__limit', String(limit));
    return this.api.get<{ success: boolean; data: AuditLogRecord[]; total: number }>('/logs', params);
  }

  getRoles(): Observable<{ success: boolean; data: RoleRecord[]; total: number }> {
    return this.api.get<{ success: boolean; data: RoleRecord[]; total: number }>('/role');
  }

  getPermissions(): Observable<{ success: boolean; data: PermissionItem[]; total: number }> {
    return this.api.get<{ success: boolean; data: PermissionItem[]; total: number }>('/permission');
  }

  getCompanyUsers(page = 1, limit = 20): Observable<{ success: boolean; data: CompanyUserRecord[]; total: number }> {
    const params = new HttpParams()
      .set('__page', String(page))
      .set('__limit', String(limit));
    return this.api.get<{ success: boolean; data: CompanyUserRecord[]; total: number }>('/user', params);
  }
}
