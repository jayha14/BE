import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsNotEmpty, IsString } from 'class-validator';

export class CreateSubscriberDto {
  @ApiProperty({ example: 'john@gmail.com' })
  @IsNotEmpty({
    message: 'Email is required',
  })
  email: string;

  @ApiProperty({ example: 'John Doe' })
  @IsNotEmpty({
    message: 'Name is required',
  })
  name: string;

  @ApiProperty({ example: ['nestjs', 'react'], type: [String] })
  @IsNotEmpty({
    message: 'Skills is required',
  })
  @IsArray()
  @IsString({ each: true })
  skills: string[];
}
