import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId, IsNotEmpty } from 'class-validator';
import mongoose from 'mongoose';

export class CreateResumeDto {
  @ApiProperty({ example: 'https://example.com/cv.pdf' })
  @IsNotEmpty({
    message: 'URL is required',
  })
  url: string;

  @ApiProperty({ example: '507f1f77bcf86cd799439011' })
  @IsNotEmpty({
    message: 'Company ID is required',
  })
  @IsMongoId({
    message: 'Company ID is not valid',
  })
  companyId: mongoose.Schema.Types.ObjectId;

  @ApiProperty({ example: '507f1f77bcf86cd799439012' })
  @IsNotEmpty({
    message: 'Job ID is required',
  })
  @IsMongoId({
    message: 'Job ID is not valid',
  })
  jobId: mongoose.Schema.Types.ObjectId;
}

export class CreateUserCvDto {
  @ApiProperty({ example: 'https://example.com/cv.pdf' })
  @IsNotEmpty({
    message: 'url is required',
  })
  url: string;

  @ApiProperty({ example: '507f1f77bcf86cd799439011' })
  @IsNotEmpty({
    message: 'companyId is required',
  })
  @IsMongoId({
    message: 'companyId is not valid',
  })
  companyId: mongoose.Schema.Types.ObjectId;

  @ApiProperty({ example: '507f1f77bcf86cd799439012' })
  @IsNotEmpty({
    message: 'jobId is required',
  })
  @IsMongoId({
    message: 'jobId is not valid',
  })
  jobId: mongoose.Schema.Types.ObjectId;
}
