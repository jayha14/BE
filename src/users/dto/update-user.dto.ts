import { ApiProperty, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsEmail,
  IsMongoId,
  IsNotEmpty,
  IsNotEmptyObject,
  IsObject,
  ValidateNested,
} from 'class-validator';
import mongoose from 'mongoose';
import { Company, CreateUserDto } from './create-user.dto';

export class UpdateUserDto extends PartialType(CreateUserDto) {
  @ApiProperty({ example: '507f1f77bcf86cd799439011' })
  @IsNotEmpty({
    message: 'ID is required',
  })
  _id: string;

  @ApiProperty({ example: 'John Doe' })
  @IsNotEmpty({
    message: 'Name is required',
  })
  name: string;

  @ApiProperty({ example: 'john@gmail.com' })
  @IsEmail()
  @IsNotEmpty({
    message: 'Email is required',
  })
  email: string;

  @ApiProperty({ example: 25 })
  @IsNotEmpty({
    message: 'Age is required',
  })
  age: number;

  @ApiProperty({ example: 'Ha Noi' })
  @IsNotEmpty({
    message: 'Address is required',
  })
  address: string;

  @ApiProperty({ example: 'male' })
  @IsNotEmpty({
    message: 'Gender is required',
  })
  gender: string;

  @ApiProperty({ example: '507f1f77bcf86cd799439011' })
  @IsNotEmpty({
    message: 'Role is required',
  })
  @IsMongoId({
    message: 'Role ID is not valid',
  })
  role: mongoose.Schema.Types.ObjectId;

  @ApiProperty({ type: Company })
  @IsNotEmptyObject()
  @IsObject()
  @ValidateNested()
  @Type(() => Company)
  company: Company;
}
