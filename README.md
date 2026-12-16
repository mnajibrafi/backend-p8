# Praktikum Backend: User dan Product Microservices

## Persiapan

```powershell
cd "C:\Back End\backend-p8\user-service"
npm install
npm run build
npm test
npm run test:e2e

cd "C:\Back End\backend-p8\product-service"
npm install
npm run build
npm test
npm run test:e2e
```

## Menjalankan service

Jalankan masing-masing terminal secara terpisah:

```powershell
cd "C:\Back End\backend-p8\user-service"
npm run start
```

```powershell
cd "C:\Back End\backend-p8\product-service"
npm run start
```

## Endpoint penting

- User: `http://localhost:3001/users`
- Login: `POST http://localhost:3001/users/login`
- Validasi user: `GET http://localhost:3001/users/:id/validate`
- Product: `http://localhost:3002/products`
- Filter: `GET http://localhost:3002/products?category=electronics&minPrice=100000`

Endpoint create, update, dan delete produk serta update/delete user memerlukan header:

```text
x-user-role: admin
```
