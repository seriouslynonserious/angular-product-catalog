import { afterNextRender, Component, DestroyRef, inject, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ProductService } from '../../services/product.service';

@Component({
  selector: 'app-category-filter',
  templateUrl: './category-filter.html',
  styleUrl: './category-filter.scss',
})
export class CategoryFilter {
  private readonly service = inject(ProductService);
  private readonly destroyRef = inject(DestroyRef);
  // The list owns pagination. An empty selection tells it to show all categories.
  readonly categoryChange = output<string>();
  readonly categories = signal<string[]>([]);
  readonly failed = signal(false);

  constructor() {
    afterNextRender(() => this.loadCategories());
  }

  loadCategories() {
    this.failed.set(false);
    this.service
      .getCategories()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (list) => this.categories.set(list),
        error: () => this.failed.set(true),
      });
  }
}
