import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-toggle-switch',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './toggle-switch.component.html',
  styleUrls: ['./toggle-switch.component.css']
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
