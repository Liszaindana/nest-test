import {
  IsBoolean,
  IsIn,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

const supportedActions = ['create', 'read', 'update', 'delete', 'manage'];
const supportedSubjects = [
  'Book',
  'User',
  'Role',
  'Permission',
  'Author',
  'Publisher',
  'Category',
  'Customer',
  'Order',
  'Payment',
  'Shipment',
];

export class CreatePermissionDto {
  @IsString()
  @IsIn(supportedActions)
  action: string;

  @IsString()
  @IsIn(supportedSubjects)
  subject: string;

  @IsOptional()
  @IsObject()
  conditions?: Record<string, unknown> | null;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  description?: string;

  @IsOptional()
  @IsBoolean()
  inverted?: boolean;
}
