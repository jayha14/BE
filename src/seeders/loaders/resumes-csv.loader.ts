import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { SoftDeleteModel } from 'soft-delete-plugin-mongoose';
import { Resume, ResumeDocument } from 'src/resumes/schemas/resume.chema';
import { SeederLoader } from '../interfaces/seeder-loader.interface';
import { parseCsvFile } from '../utils/csv.util';
import {
  buildHistoryArray,
  buildNestedRef,
  parseBoolean,
  parseObjectId,
  parseOptionalDate,
} from '../utils/csv-mapper.util';
import { getSeederFilePath } from '../utils/path.util';

const RESUMES_CSV = 'nest.resumes.csv';

@Injectable()
export class ResumesCsvLoader implements SeederLoader {
  readonly name = 'resumes-csv';
  private readonly logger = new Logger(ResumesCsvLoader.name);

  constructor(
    @InjectModel(Resume.name)
    private resumeModel: SoftDeleteModel<ResumeDocument>,
  ) {}

  async shouldRun(): Promise<boolean> {
    const count = await this.resumeModel.countDocuments({});
    return count === 0;
  }

  async run(): Promise<void> {
    const rows = parseCsvFile(getSeederFilePath(RESUMES_CSV));

    const documents = rows.map((row) => ({
      _id: parseObjectId(row._id),
      email: row.email,
      userId: parseObjectId(row.userId),
      url: row.url,
      status: row.status,
      companyId: parseObjectId(row.companyId),
      jobId: parseObjectId(row.jobId),
      history: buildHistoryArray(row),
      createdBy: buildNestedRef(row, 'createdBy'),
      isDeleted: parseBoolean(row.isDeleted),
      createdAt: parseOptionalDate(row.createdAt),
      updatedAt: parseOptionalDate(row.updatedAt),
    }));

    await this.resumeModel.insertMany(documents);
    this.logger.log(`Seeded ${documents.length} resumes from ${RESUMES_CSV}`);
  }
}
