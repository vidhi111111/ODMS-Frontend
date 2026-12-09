import { AbstractControl } from '@angular/forms';

export const MOBILE_REGEX = /^\d{10}$/;

export function isControlInvalid(control: AbstractControl | null): boolean {
  return !!(control && control.invalid && (control.dirty || control.touched));
}

export function getControlError(control: AbstractControl | null, label: string): string {
  if (!control || !control.errors) return '';
  if (control.errors['required']) return `${label} is required.`;
  if (control.errors['email']) return `Enter a valid ${label.toLowerCase()}.`;
  if (control.errors['pattern']) return `${label} must be exactly 10 digits.`;
  if (control.errors['minlength']) {
    return `${label} must be at least ${control.errors['minlength'].requiredLength} characters.`;
  }
  if (control.errors['maxlength']) {
    return `${label} must be at most ${control.errors['maxlength'].requiredLength} characters.`;
  }
  return `Invalid ${label.toLowerCase()}.`;
}
