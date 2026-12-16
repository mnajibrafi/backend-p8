import { Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Min,
} from 'class-validator';

export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  readonly name: string;

  @IsString()
  @IsNotEmpty()
  readonly slug: string;

  @IsNumber()
  @IsPositive()
  readonly price: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  readonly stock: number;

  @IsOptional()
  @IsString()
  readonly description?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  readonly category?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  readonly ownerUserId?: number;
}
