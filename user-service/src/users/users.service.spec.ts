import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { UsersService } from './users.service';

describe('UsersService', () => {
  let usersService: UsersService;

  beforeEach(() => {
    usersService = new UsersService();
  });

  it('creates users without exposing their password', () => {
    const user = usersService.create({
      name: 'Andi',
      email: 'andi@example.com',
      password: 'password123',
    });

    expect(user.email).toBe('andi@example.com');
    expect(user).not.toHaveProperty('password');
  });

  it('rejects duplicate email addresses regardless of case', () => {
    expect(() =>
      usersService.create({
        name: 'Another admin',
        email: 'ADMIN@example.com',
        password: 'password123',
      }),
    ).toThrow(ConflictException);
  });

  it('validates login credentials without returning the password', () => {
    const user = usersService.validateCredentials(
      'ADMIN@example.com',
      'admin12345',
    );

    expect(user.email).toBe('admin@example.com');
    expect(user).not.toHaveProperty('password');
    expect(() =>
      usersService.validateCredentials('admin@example.com', 'wrongpassword'),
    ).toThrow(UnauthorizedException);
  });
});
