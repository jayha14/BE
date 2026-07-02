import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty } from 'class-validator';
import mongoose from 'mongoose';

export class CreateRoleDto {
  @ApiProperty({ example: 'ADMIN' })
  @IsNotEmpty({
    message: 'Name is required',
  })
  name: string;

  @ApiProperty({ example: 'Administrator role' })
  @IsNotEmpty({
    message: 'Description is required',
  })
  description: string;

  @ApiProperty({
    example: ['507f1f77bcf86cd799439011'],
    type: [String],
  })
  @IsNotEmpty({
    message: 'Permissions is required',
  })
  permissions: mongoose.Schema.Types.ObjectId[];

  @ApiProperty({ example: true })
  @IsNotEmpty({
    message: 'Is active is required',
  })
  @IsBoolean({
    message: 'Is active must be a boolean',
  })
  isActive: boolean;
}
