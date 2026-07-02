import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class UpdateCompanyDto {
  @ApiProperty({ example: 'ABC Technology' })
  @IsNotEmpty({
    message: 'Name is required',
  })
  name: string;

  @ApiProperty({ example: 'Ha Noi, Vietnam' })
  @IsNotEmpty({
    message: 'Address is required',
  })
  address: string;

  @ApiProperty({ example: 'IT company' })
  @IsNotEmpty({
    message: 'Description is required',
  })
  description: string;

  @ApiProperty({ example: 'https://example.com/logo.png' })
  @IsNotEmpty({
    message: 'Logo is required',
  })
  logo: string;
}
