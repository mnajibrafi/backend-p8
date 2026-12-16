import {
  BadGatewayException,
  ConflictException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductResponseDto } from './dto/product-response.dto';
import { Product } from './entities/product.entity';
import { plainToInstance } from 'class-transformer';

export interface ProductFilter {
  category?: string;
  minPrice?: number;
}

@Injectable()
export class ProductsService {
  private readonly products: Product[] = [
    {
      id: 1,
      name: 'Laptop',
      slug: 'laptop',
      price: 15000000,
      stock: 10,
      description: 'Laptop gaming',
      category: 'electronics',
      createdAt: new Date(),
    },
  ];
  private nextId = 2;
  private readonly userServiceUrl =
    process.env.USER_SERVICE_URL ?? 'http://localhost:3001';

  findAll(filter: ProductFilter = {}): ProductResponseDto[] {
    const products = this.products.filter((product) => {
      const matchesCategory =
        !filter.category ||
        product.category.toLowerCase() === filter.category.toLowerCase();
      const matchesMinPrice =
        filter.minPrice === undefined || product.price >= filter.minPrice;
      return matchesCategory && matchesMinPrice;
    });
    return products.map((product) => this.toResponse(product));
  }

  findOne(id: number): ProductResponseDto {
    return this.toResponse(this.getProduct(id));
  }

  async create(
    createProductDto: CreateProductDto,
  ): Promise<ProductResponseDto> {
    const slug = createProductDto.slug.trim().toLowerCase();
    this.ensureSlugAvailable(slug);
    if (createProductDto.ownerUserId !== undefined) {
      await this.validateOwner(createProductDto.ownerUserId);
    }

    const product: Product = {
      id: this.nextId++,
      name: createProductDto.name,
      slug,
      price: createProductDto.price,
      stock: createProductDto.stock,
      description: createProductDto.description,
      category: createProductDto.category?.trim() || 'uncategorized',
      ownerUserId: createProductDto.ownerUserId,
      createdAt: new Date(),
    };
    this.products.push(product);
    return this.toResponse(product);
  }

  async update(
    id: number,
    updateProductDto: UpdateProductDto,
  ): Promise<ProductResponseDto> {
    const product = this.getProduct(id);
    const slug = updateProductDto.slug?.trim().toLowerCase();
    if (slug) {
      this.ensureSlugAvailable(slug, id);
    }
    if (updateProductDto.ownerUserId !== undefined) {
      await this.validateOwner(updateProductDto.ownerUserId);
    }

    Object.assign(product, updateProductDto);
    if (slug) {
      product.slug = slug;
    }
    if (updateProductDto.category !== undefined) {
      product.category = updateProductDto.category.trim();
    }
    return this.toResponse(product);
  }

  remove(id: number): void {
    const index = this.products.findIndex((product) => product.id === id);
    if (index === -1) {
      throw new NotFoundException(`Produk dengan ID ${id} tidak ditemukan`);
    }
    this.products.splice(index, 1);
  }

  private getProduct(id: number): Product {
    const product = this.products.find((item) => item.id === id);
    if (!product) {
      throw new NotFoundException(`Produk dengan ID ${id} tidak ditemukan`);
    }
    return product;
  }

  private ensureSlugAvailable(slug: string, exceptId?: number): void {
    const existing = this.products.find(
      (product) => product.slug === slug && product.id !== exceptId,
    );
    if (existing) {
      throw new ConflictException('Slug sudah digunakan');
    }
  }

  private async validateOwner(userId: number): Promise<void> {
    let response: Response;
    try {
      response = await fetch(
        `${this.userServiceUrl}/users/${userId}/validate`,
        { signal: AbortSignal.timeout(3000) },
      );
    } catch (error) {
      throw new ServiceUnavailableException(
        `User Service tidak dapat dihubungi: ${
          error instanceof Error ? error.message : 'unknown error'
        }`,
      );
    }

    if (response.status === 404) {
      throw new NotFoundException(`User dengan ID ${userId} tidak ditemukan`);
    }
    if (!response.ok) {
      throw new BadGatewayException(
        `User Service mengembalikan status ${response.status}`,
      );
    }
  }

  private toResponse(product: Product): ProductResponseDto {
    return plainToInstance(ProductResponseDto, product, {
      excludeExtraneousValues: true,
    });
  }
}
