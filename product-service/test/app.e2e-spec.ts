import { Test, TestingModule } from '@nestjs/testing';
import {
  INestApplication,
  ValidationPipe,
} from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
      }),
    );
    await app.init();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  it('/products (POST) rejects unknown properties', () => {
    return request(app.getHttpServer())
      .post('/products')
      .set('x-user-role', 'admin')
      .send({
        name: 'Mouse',
        slug: 'mouse',
        price: 100000,
        stock: 5,
        unknown: true,
      })
      .expect(400);
  });

  it('/products (GET) supports category and minimum price filters', () => {
    return request(app.getHttpServer())
      .get('/products')
      .query({ category: 'electronics', minPrice: '100000' })
      .expect(200)
      .expect((response) => {
        expect(response.body.data).toHaveLength(1);
      });
  });

  it('/products (POST) rejects a non-admin role', () => {
    return request(app.getHttpServer())
      .post('/products')
      .set('x-user-role', 'user')
      .send({
        name: 'Mouse',
        slug: 'mouse',
        price: 100000,
        stock: 5,
      })
      .expect(403);
  });

  it('/products/:id (GET) returns not found for an unknown product', () => {
    return request(app.getHttpServer())
      .get('/products/999')
      .expect(404);
  });

  it('/products (POST) rejects a duplicate slug', () => {
    return request(app.getHttpServer())
      .post('/products')
      .set('x-user-role', 'admin')
      .send({
        name: 'Another laptop',
        slug: 'LAPTOP',
        price: 100000,
        stock: 5,
      })
      .expect(409);
  });

  afterEach(async () => {
    await app.close();
  });
});
