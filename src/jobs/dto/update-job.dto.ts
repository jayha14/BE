import { ApiProperty, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsNotEmpty,
  IsNotEmptyObject,
  IsObject,
  ValidateNested,
} from 'class-validator';
import { Company } from 'src/users/dto/create-user.dto';
import { CreateJobDto } from './create-job.dto';

export class UpdateJobDto extends PartialType(CreateJobDto) {
  @ApiProperty({ example: 'NestJS Developer' })
  @IsNotEmpty({
    message: 'Name is required',
  })
  name: string;

  @ApiProperty({ example: ['nestjs', 'typescript'], type: [String] })
  @IsNotEmpty({
    message: 'Skills is required',
  })
  skills: string[];

  @ApiProperty({ type: Company })
  @IsNotEmpty({
    message: 'Company is required',
  })
  @IsNotEmptyObject()
  @IsObject()
  @ValidateNested()
  @Type(() => Company)
  company: Company;

  @ApiProperty({ example: 'Ha Noi' })
  @IsNotEmpty({
    message: 'Location is required',
  })
  location: string;

  @ApiProperty({ example: 1500 })
  @IsNotEmpty({
    message: 'Salary is required',
  })
  salary: number;

  @ApiProperty({ example: 5 })
  @IsNotEmpty({
    message: 'Quantity is required',
  })
  quantity: number;

  @ApiProperty({ example: 'senior' })
  @IsNotEmpty({
    message: 'Level is required',
  })
  level: string;

  @ApiProperty({ example: 'Job description here' })
  @IsNotEmpty({
    message: 'Description is required',
  })
  description: string;

  @ApiProperty({ example: '2026-01-01' })
  @IsNotEmpty({
    message: 'Start date is required',
  })
  startDate: Date;

  @ApiProperty({ example: '2026-12-31' })
  @IsNotEmpty({
    message: 'End date is required',
  })
  endDate: Date;

  @ApiProperty({ example: true })
  @IsNotEmpty({
    message: 'Is active is required',
  })
  isActive: boolean;
}
