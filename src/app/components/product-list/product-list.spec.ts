import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ProductList } from './product-list';

describe('ProductList', () => {
  it('requests the first 12 products and resets the list when filtering', () => {
    TestBed.configureTestingModule({
      imports: [ProductList],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(ProductList);
    fixture.detectChanges();

    const http = TestBed.inject(HttpTestingController);
    http.expectOne('https://dummyjson.com/products/category-list').flush(['beauty']);
    const request = http.expectOne((req) => req.url === 'https://dummyjson.com/products');
    expect(request.request.params.get('limit')).toBe('12');
    expect(request.request.params.get('skip')).toBe('0');
    request.flush({
      total: 1,
      products: [
        {
          id: 1,
          title: 'Desk lamp',
          thumbnail: 'lamp.webp',
          price: 15,
          rating: 4.5,
          availabilityStatus: 'Low Stock',
        },
      ],
    });
    fixture.detectChanges();

    const card = fixture.nativeElement.querySelector('article');
    expect(card.querySelector('img').alt).toBe('Desk lamp');
    expect(card.textContent).toContain('$15.00');
    expect(card.textContent).toContain('Low Stock');
    const select = fixture.nativeElement.querySelector('select');
    select.value = 'beauty';
    select.dispatchEvent(new Event('change'));
    const filtered = http.expectOne((req) => req.url.endsWith('/category/beauty'));
    expect(filtered.request.params.get('skip')).toBe('0');
    filtered.flush({ products: [], total: 0 });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('article')).toBeNull();
    http.verify();
  });

  it('retries the same page, appends once and stops at the total', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(ProductList);
    const list = fixture.componentInstance;
    const http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne((req) => req.url.endsWith('/category-list')).flush([]);
    const page = (skip: number) => http.expectOne((req) => req.params.get('skip') === String(skip));
    const products = Array.from({ length: 12 }, (_, id) => ({
      id,
      title: 'Lamp ' + id,
      price: 20,
      rating: 4,
      thumbnail: 'lamp.webp',
      availabilityStatus: 'In Stock',
    }));
    page(0).flush({ products, total: 13 });
    list.loadProducts();
    list.loadProducts();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role=status]').textContent).toContain(
      'Loading more',
    );
    page(12).flush(null, { status: 500, statusText: 'Server error' });
    fixture.detectChanges();
    expect(list.products()).toHaveLength(12);
    fixture.nativeElement.querySelector('button').click();
    page(12).flush({ products: [{ ...products[0], id: 12 }], total: 13 });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('article')).toHaveLength(13);
    expect(fixture.nativeElement.querySelector('[role=status]').textContent).toContain(
      'End of list',
    );
    list.loadProducts();
    http.verify();
  });
});
