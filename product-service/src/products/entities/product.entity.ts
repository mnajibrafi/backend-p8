export class Product {
  id: number;
  name: string;
  slug: string;
  price: number;
  stock: number;
  description?: string;
  category: string;
  ownerUserId?: number;
  createdAt: Date;
}
