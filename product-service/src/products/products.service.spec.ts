import { ConflictException } from '@nestjs/common';
import { ProductsService } from './products.service';

describe('ProductsService', () => {
  let productsService: ProductsService;

  beforeEach(() => {
    productsService = new ProductsService();
  });

  it('filters products by category and minimum price', () => {
    expect(
      productsService.findAll({
        category: 'ELECTRONICS',
        minPrice: 100000,
      }),
    ).toHaveLength(1);
    expect(
      productsService.findAll({ category: 'books', minPrice: 100000 }),
    ).toHaveLength(0);
  });

  it('rejects duplicate slugs regardless of case', async () => {
    await expect(
      productsService.create({
        name: 'Another laptop',
        slug: 'LAPTOP',
        price: 100,
        stock: 1,
      }),
    ).rejects.toThrow(ConflictException);
  });
});
