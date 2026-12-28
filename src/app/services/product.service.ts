import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { ProductPage } from '../models/product.model';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly http = inject(HttpClient);
  private readonly api = 'https://dummyjson.com/products';

  getCategories() {
    return this.http.get<string[]>(this.api + '/category-list');
  }

  getProducts(category: string, skip: number) {
    const url = category ? this.api + '/category/' + encodeURIComponent(category) : this.api;
    return this.http.get<ProductPage>(url, {
      params: {
        limit: 12,
        skip,
        // Request only the card fields. DummyJSON includes the product ID automatically.
        select: 'title,thumbnail,price,rating,availabilityStatus',
      },
    });
  }
}
