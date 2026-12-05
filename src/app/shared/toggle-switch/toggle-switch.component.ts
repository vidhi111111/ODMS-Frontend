import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-toggle-switch',
  standalone: true,
  imports: [CommonModule],
  template: `
    <label class="toggle-wrap" [class.is-disabled]="disabled">
      <span class="toggle-switch">
        <input
          type="checkbox"
          [checked]="checked"
          [disabled]="disabled"
          (change)="onToggle($event)" />
        <span class="toggle-slider"></span>
      </span>
      <span class="toggle-label" [ngClass]="checked ? 'is-active' : 'is-inactive'">
        {{ checked ? activeLabel : inactiveLabel }}
      </span>
    </label>
  `,
  styles: [`
    .toggle-wrap {
      display: inline-flex;
      align-items: center;
      gap: 9px;
      cursor: pointer;
      user-select: none;
    }
    .toggle-wrap.is-disabled { opacity: 0.55; cursor: not-allowed; }
    .toggle-switch {
      position: relative;
      display: inline-block;
      width: 44px;
      height: 24px;
      flex-shrink: 0;
    }
    .toggle-switch input { opacity: 0; width: 0; height: 0; }
    .toggle-slider {
      position: absolute;
      cursor: pointer;
      inset: 0;
      background: #cbd5e1;
      border-radius: 34px;
      transition: 0.22s ease;
    }
    .toggle-slider::before {
      position: absolute;
      content: '';
      height: 18px;
      width: 18px;
      left: 3px;
      bottom: 3px;
      background: #fff;
      border-radius: 50%;
      transition: 0.22s ease;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
    }
    .toggle-switch input:checked + .toggle-slider { background: #128346; }
    .toggle-switch input:checked + .toggle-slider::before { transform: translateX(20px); }
    .toggle-switch input:disabled + .toggle-slider { cursor: not-allowed; }
    .toggle-label {
      font-size: 11.5px;
      font-weight: 700;
      font-family: var(--font-header);
      text-transform: uppercase;
      min-width: 62px;
    }
    .toggle-label.is-active { color: #128346; }
    .toggle-label.is-inactive { color: #c52d35; }
  `]
})
export class ToggleSwitchComponent {
  @Input() checked = false;
  @Input() disabled = false;
  @Input() activeLabel = 'Active';
  @Input() inactiveLabel = 'Inactive';
  @Output() toggled = new EventEmitter<boolean>();

  onToggle(event: Event): void {
    if (this.disabled) return;
    const input = event.target as HTMLInputElement;
    this.toggled.emit(input.checked);
  }
}
