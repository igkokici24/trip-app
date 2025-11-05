import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule, NgClass } from '@angular/common';

@Component({
  selector: 'app-button',
  standalone: true,
  imports: [CommonModule, NgClass],
  template: `
    <button
      class="inline-flex items-center justify-center rounded px-3 py-1 text-sm border transition"
      [disabled]="disabled || loading"
      [ngClass]="
        disabled || loading
          ? 'bg-gray-100 text-gray-500 border-gray-300 cursor-not-allowed'
          : 'bg-indigo-600 text-white border-indigo-600 hover:bg-indigo-700'
      "
      (click)="onClick()"
    >
      {{ label }}
    </button>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ButtonComponent {
  @Input() label = 'Button';
  @Input() keepLabelOnLoading = false;
  @Input() disabled = false;
  @Input() loading = false;
  @Output() clicked = new EventEmitter<void>();

  onClick(): void {
    if (!this.disabled && !this.loading) {
      this.clicked.emit();
    }
  }
}
