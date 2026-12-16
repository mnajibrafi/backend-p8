import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { plainToInstance } from 'class-transformer';
import { CreateUserDto, UserRole } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
  private readonly users: User[] = [
    {
      id: 1,
      name: 'Administrator',
      email: 'admin@example.com',
      password: this.hashPassword('admin12345'),
      role: UserRole.ADMIN,
      createdAt: new Date(),
    },
  ];
  private nextId = 2;

  findAll(): UserResponseDto[] {
    return this.users.map((user) => this.toResponse(user));
  }

  findOne(id: number): UserResponseDto {
    return this.toResponse(this.getUser(id));
  }

  findByEmail(email: string): User | undefined {
    const normalizedEmail = email.trim().toLowerCase();
    return this.users.find((user) => user.email === normalizedEmail);
  }

  create(createUserDto: CreateUserDto): UserResponseDto {
    const email = createUserDto.email.trim().toLowerCase();
    if (this.findByEmail(email)) {
      throw new ConflictException('Email sudah terdaftar');
    }

    const user: User = {
      id: this.nextId++,
      name: createUserDto.name,
      email,
      password: this.hashPassword(createUserDto.password),
      role: createUserDto.role ?? UserRole.USER,
      createdAt: new Date(),
    };
    this.users.push(user);
    return this.toResponse(user);
  }

  update(id: number, updateUserDto: UpdateUserDto): UserResponseDto {
    const user = this.getUser(id);
    const email = updateUserDto.email?.trim().toLowerCase();
    if (email) {
      const existing = this.findByEmail(email);
      if (existing && existing.id !== id) {
        throw new ConflictException('Email sudah terdaftar');
      }
    }

    Object.assign(user, updateUserDto);
    if (email) {
      user.email = email;
    }
    if (updateUserDto.password) {
      user.password = this.hashPassword(updateUserDto.password);
    }
    return this.toResponse(user);
  }

  remove(id: number): void {
    const index = this.users.findIndex((user) => user.id === id);
    if (index === -1) {
      throw new NotFoundException(`User dengan ID ${id} tidak ditemukan`);
    }
    this.users.splice(index, 1);
  }

  validateCredentials(email: string, password: string): UserResponseDto {
    const user = this.findByEmail(email);
    if (!user || !this.passwordMatches(password, user.password)) {
      throw new UnauthorizedException('Email atau password salah');
    }
    return this.toResponse(user);
  }

  private getUser(id: number): User {
    const user = this.users.find((item) => item.id === id);
    if (!user) {
      throw new NotFoundException(`User dengan ID ${id} tidak ditemukan`);
    }
    return user;
  }

  private toResponse(user: User): UserResponseDto {
    return plainToInstance(UserResponseDto, user, {
      excludeExtraneousValues: true,
    });
  }

  private hashPassword(password: string): string {
    const salt = randomBytes(16).toString('hex');
    const hash = scryptSync(password, salt, 64).toString('hex');
    return `${salt}:${hash}`;
  }

  private passwordMatches(password: string, storedHash: string): boolean {
    const [salt, hash] = storedHash.split(':');
    if (!salt || !hash) {
      return false;
    }
    const expected = Buffer.from(hash, 'hex');
    const actual = scryptSync(password, salt, expected.length);
    return expected.length === actual.length && timingSafeEqual(expected, actual);
  }
}
