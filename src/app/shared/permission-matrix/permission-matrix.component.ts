import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { PermissionItem } from '../../core/services/company.service';

interface ModuleRow {
  module: string;
  label: string;
  perms: PermissionItem[];
  byCol: Record<string, PermissionItem | undefined>;
}

@Component({
  selector: 'app-permission-matrix',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './permission-matrix.component.html',
  styleUrls: ['./permission-matrix.component.css']
})
export class PermissionMatrixComponent implements OnChanges {
  @Input() permissions: PermissionItem[] = [];
  @Input() selectedIds: string[] = [];
  @Input() readOnly = false;
  @Output() selectionChange = new EventEmitter<string[]>();

  readonly columns = [
    { key: 'view', label: 'View' },
    { key: 'add', label: 'Create' },
    { key: 'change', label: 'Edit' },
    { key: 'status', label: 'Status' },
    { key: 'assign', label: 'Assign / Map' }
  ];

  rows: ModuleRow[] = [];

  ngOnChanges(): void {
    this.buildRows();
  }

  private mapActionToCol(action: string): string {
    const a = (action || '').toLowerCase();
    if (a.includes('view')) return 'view';
    if (a.includes('add') || a.includes('create')) return 'add';
    if (a.includes('status')) return 'status';
    if (a.includes('assign') || a.includes('map')) return 'assign';
    if (a.includes('change') || a.includes('edit')) return 'change';
    return 'view';
  }

  private buildRows(): void {
    const map = new Map<string, ModuleRow>();
    for (const p of this.permissions) {
      const mod = (p.module || 'general').toLowerCase();
      if (!map.has(mod)) {
        map.set(mod, {
          module: mod,
          label: mod.charAt(0).toUpperCase() + mod.slice(1),
          perms: [],
          byCol: {}
        });
      }
      const row = map.get(mod)!;
      row.perms.push(p);
      row.byCol[this.mapActionToCol(p.action)] = p;
    }
    this.rows = Array.from(map.values());
  }

  isSelected(id: string): boolean {
    return this.selectedIds.includes(id);
  }

  isAllSelected(): boolean {
    return this.permissions.length > 0 && this.permissions.every(p => this.isSelected(p.id));
  }

  isRowAllSelected(row: ModuleRow): boolean {
    return row.perms.length > 0 && row.perms.every(p => this.isSelected(p.id));
  }

  toggleAll(checked: boolean): void {
    if (this.readOnly) return;
    const next = checked ? this.permissions.map(p => p.id) : [];
    this.selectionChange.emit(next);
  }

  toggleRow(row: ModuleRow, checked: boolean): void {
    if (this.readOnly) return;
    const rowIds = new Set(row.perms.map(p => p.id));
    const next = checked
      ? Array.from(new Set([...this.selectedIds, ...rowIds]))
      : this.selectedIds.filter(id => !rowIds.has(id));
    this.selectionChange.emit(next);
  }

  toggleOne(permId: string, checked: boolean): void {
    if (this.readOnly) return;
    const next = checked
      ? Array.from(new Set([...this.selectedIds, permId]))
      : this.selectedIds.filter(id => id !== permId);
    this.selectionChange.emit(next);
  }
}
