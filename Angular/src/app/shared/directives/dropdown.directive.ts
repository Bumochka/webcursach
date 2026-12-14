import { Directive, ElementRef, inject, signal } from '@angular/core';

@Directive({
  selector: '[appDropdown]',
  exportAs: 'appDropdown',
  host: {
    '[class.open]': 'isOpen()',
    '(click)': 'toggle($event)',
    '(document:click)': 'onDocumentClick($event)',
  },
})
export class DropdownDirective {
  private elementRef = inject(ElementRef<HTMLElement>);
  public readonly isOpen = signal(false);

  public toggle(event: Event): void {
    event.stopPropagation();
    this.isOpen.update((open) => !open);
  }

  public close(): void {
    this.isOpen.set(false);
  }

  public onDocumentClick(event: Event): void {
    if (!this.elementRef.nativeElement.contains(event.target as Node)) {
      this.isOpen.set(false);
    }
  }
}
