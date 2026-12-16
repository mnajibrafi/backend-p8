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

  it('/users/login rejects invalid credentials', () => {
    return request(app.getHttpServer())
      .post('/users/login')
      .send({
        email: 'admin@example.com',
        password: 'wrongpassword',
      })
      .expect(401);
  });

  it('/users (POST) rejects invalid email', () => {
    return request(app.getHttpServer())
      .post('/users')
      .send({
        name: 'Andi',
        email: 'invalid-email',
        password: 'password123',
      })
      .expect(400);
  });

  it('/users/:id (PUT) rejects a non-admin role', () => {
    return request(app.getHttpServer())
      .put('/users/1')
      .set('x-user-role', 'user')
      .send({ name: 'Updated Admin' })
      .expect(403);
  });

  it('/users/:id (GET) returns not found for an unknown user', () => {
    return request(app.getHttpServer())
      .get('/users/999')
      .expect(404);
  });

  afterEach(async () => {
    await app.close();
  });
});
