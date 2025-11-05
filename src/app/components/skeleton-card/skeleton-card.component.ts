import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-skeleton-card',
  standalone: true,
  template: `
    <li class="rounded border overflow-hidden">
      <div class="h-48 w-full bg-gray-200 animate-pulse"></div>
      <div class="p-3 space-y-2 animate-pulse">
        <div class="h-4 w-2/3 bg-gray-200 rounded"></div>
        <div class="flex items-center gap-3">
          <div class="h-3 w-16 bg-gray-200 rounded"></div>
          <div class="h-3 w-20 bg-gray-200 rounded"></div>
          <div class="h-3 w-24 bg-gray-200 rounded"></div>
        </div>
        <div class="h-3 w-32 bg-gray-200 rounded"></div>
      </div>
    </li>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SkeletonCardComponent {}
