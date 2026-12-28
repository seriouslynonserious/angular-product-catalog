import {
  afterNextRender,
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subscription } from 'rxjs';

import { Product } from '../../models/product.model';
import { ProductService } from '../../services/product.service';
import { ProductCard } from '../product-card/product-card';
import { CategoryFilter } from '../category-filter/category-filter';

@Component({
  imports: [CategoryFilter, ProductCard],
  selector: 'app-product-list',
  styleUrl: './product-list.scss',
  templateUrl: './product-list.html',
})
export class ProductList {
  private readonly service = inject(ProductService);
  private productRequest?: Subscription;
  readonly products = signal<Product[]>([]);

  readonly loading = signal(false);
  readonly failed = signal(false);
  readonly finished = signal(false);
  private category = '';
  private readonly destroyRef = inject(DestroyRef);
  private readonly bottom = viewChild<ElementRef>('bottom');

  constructor() {
    afterNextRender(() => {
      this.loadProducts();
    });

    effect((onCleanup) => {
      const bottom = this.bottom();
      if (!bottom || typeof IntersectionObserver === 'undefined') return;
      const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting && bottom === this.bottom()) this.loadProducts();
      });
      observer.observe(bottom.nativeElement);
      onCleanup(() => observer.disconnect());
    });
  }

  changeCategory(category: string) {
    this.productRequest?.unsubscribe();
    this.category = category;
    this.products.set([]);
    this.loading.set(false);
    this.finished.set(false);
    this.loadProducts();
  }

  loadProducts() {
    if (this.loading() || this.finished()) return;
    this.loading.set(true);
    this.failed.set(false);
    this.productRequest = this.service
      .getProducts(this.category, this.products().length)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ products, total }) => {
          this.products.update((current) => [...current, ...products]);
          this.finished.set(!products.length || this.products().length >= total);
          this.loading.set(false);
        },
        error: () => {
          this.failed.set(true);
          this.loading.set(false);
        },
      });
  }
}
