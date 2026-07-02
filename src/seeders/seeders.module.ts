import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { softDeletePlugin } from 'soft-delete-plugin-mongoose';
import { Company, CompanySchema } from 'src/companies/schemas/company.schema';
import { Job, JobSchema } from 'src/jobs/schemas/job.schema';
import {
  Permission,
  PermissionSchema,
} from 'src/permissions/schemas/permission.chema';
import { Resume, ResumeSchema } from 'src/resumes/schemas/resume.chema';
import { Role, RoleSchema } from 'src/roles/schemas/role.chema';
import { User, UserSchema } from 'src/users/schemas/user.schema';
import { SeedersService } from './seeders.service';
import { PermissionsCsvLoader } from './loaders/permissions-csv.loader';
import { RolesCsvLoader } from './loaders/roles-csv.loader';
import { UsersCsvLoader } from './loaders/users-csv.loader';
import { CompaniesCsvLoader } from './loaders/companies-csv.loader';
import { JobsCsvLoader } from './loaders/jobs-csv.loader';
import { ResumesCsvLoader } from './loaders/resumes-csv.loader';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: () => ({
        uri: process.env.MONGO_URI,
        connectionFactory: (connection) => {
          connection.plugin(softDeletePlugin);
          return connection;
        },
      }),
    }),
    MongooseModule.forFeature([
      { name: Permission.name, schema: PermissionSchema },
      { name: Role.name, schema: RoleSchema },
      { name: User.name, schema: UserSchema },
      { name: Company.name, schema: CompanySchema },
      { name: Job.name, schema: JobSchema },
      { name: Resume.name, schema: ResumeSchema },
    ]),
  ],
  providers: [
    SeedersService,
    PermissionsCsvLoader,
    RolesCsvLoader,
    UsersCsvLoader,
    CompaniesCsvLoader,
    JobsCsvLoader,
    ResumesCsvLoader,
  ],
})
export class SeedersModule {}
