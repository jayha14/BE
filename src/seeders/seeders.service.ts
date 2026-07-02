import { Injectable, Logger } from '@nestjs/common';
import { SeederLoader } from './interfaces/seeder-loader.interface';
import { PermissionsCsvLoader } from './loaders/permissions-csv.loader';
import { RolesCsvLoader } from './loaders/roles-csv.loader';
import { UsersCsvLoader } from './loaders/users-csv.loader';
import { CompaniesCsvLoader } from './loaders/companies-csv.loader';
import { JobsCsvLoader } from './loaders/jobs-csv.loader';
import { ResumesCsvLoader } from './loaders/resumes-csv.loader';

@Injectable()
export class SeedersService {
  private readonly logger = new Logger(SeedersService.name);
  private readonly loaders: SeederLoader[];

  constructor(
    permissionsCsvLoader: PermissionsCsvLoader,
    rolesCsvLoader: RolesCsvLoader,
    usersCsvLoader: UsersCsvLoader,
    companiesCsvLoader: CompaniesCsvLoader,
    jobsCsvLoader: JobsCsvLoader,
    resumesCsvLoader: ResumesCsvLoader,
  ) {
    this.loaders = [
      permissionsCsvLoader,
      rolesCsvLoader,
      usersCsvLoader,
      companiesCsvLoader,
      jobsCsvLoader,
      resumesCsvLoader,
    ];
  }

  async run(): Promise<void> {
    this.logger.log('Starting database seed...');

    for (const loader of this.loaders) {
      const shouldRun = await loader.shouldRun();
      if (!shouldRun) {
        this.logger.log(`Skipped ${loader.name} (already has data)`);
        continue;
      }

      this.logger.log(`Running ${loader.name}...`);
      await loader.run();
    }

    this.logger.log('Database seed completed.');
  }
}
