import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class CreatePermissionDto {
  @ApiProperty({ example: 'Create user' })
  @IsNotEmpty({
    message: 'Name is required',
  })
  name: string;

  @ApiProperty({ example: '/api/v1/users' })
  @IsNotEmpty({
    message: 'Api path is required',
  })
  apiPath: string;

  @ApiProperty({ example: 'POST', enum: ['GET', 'POST', 'PATCH', 'DELETE'] })
  @IsNotEmpty({
    message: 'Method is required',
  })
  method: string;

  @ApiProperty({ example: 'USERS' })
  @IsNotEmpty({
    message: 'Module is required',
  })
  module: string;
}
