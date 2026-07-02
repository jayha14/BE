import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { SoftDeleteModel } from 'soft-delete-plugin-mongoose';
import { Job, JobDocument } from 'src/jobs/schemas/job.schema';
import { SeederLoader } from '../interfaces/seeder-loader.interface';
import { parseCsvFile } from '../utils/csv.util';
import {
  buildNestedRef,
  collectIndexedValues,
  parseBoolean,
  parseObjectId,
  parseOptionalDate,
} from '../utils/csv-mapper.util';
import { getSeederFilePath } from '../utils/path.util';

const JOBS_CSV = 'nest.jobs.csv';

@Injectable()
export class JobsCsvLoader implements SeederLoader {
  readonly name = 'jobs-csv';
  private readonly logger = new Logger(JobsCsvLoader.name);

  constructor(
    @InjectModel(Job.name)
    private jobModel: SoftDeleteModel<JobDocument>,
  ) {}

  async shouldRun(): Promise<boolean> {
    const count = await this.jobModel.countDocuments({});
    return count === 0;
  }

  async run(): Promise<void> {
    const rows = parseCsvFile(getSeederFilePath(JOBS_CSV));

    const documents = rows.map((row) => {
      const companyId = parseObjectId(row['company._id']);

      return {
        _id: parseObjectId(row._id),
        name: row.name,
        skills: collectIndexedValues(row, 'skills'),
        company: companyId
          ? {
              _id: companyId,
              name: row['company.name'],
              logo: row['company.logo'],
            }
          : undefined,
        location: row.location,
        salary: Number(row.salary),
        quantity: Number(row.quantity),
        level: row.level,
        description: row.description,
        startDate: parseOptionalDate(row.startDate),
        endDate: parseOptionalDate(row.endDate),
        isActive: parseBoolean(row.isActive),
        createdBy: buildNestedRef(row, 'createdBy'),
        updatedBy: buildNestedRef(row, 'updatedBy'),
        isDeleted: parseBoolean(row.isDeleted),
        createdAt: parseOptionalDate(row.createdAt),
        updatedAt: parseOptionalDate(row.updatedAt),
      };
    });

    await this.jobModel.insertMany(documents);
    this.logger.log(`Seeded ${documents.length} jobs from ${JOBS_CSV}`);
  }
}
