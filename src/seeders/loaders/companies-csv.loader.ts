import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { SoftDeleteModel } from 'soft-delete-plugin-mongoose';
import {
  Company,
  CompanyDocument,
} from 'src/companies/schemas/company.schema';
import { User, UserDocument } from 'src/users/schemas/user.schema';
import { SeederLoader } from '../interfaces/seeder-loader.interface';
import { parseCsvFile } from '../utils/csv.util';
import {
  buildNestedRef,
  parseBoolean,
  parseOptionalDate,
} from '../utils/csv-mapper.util';
import { getSeederFilePath } from '../utils/path.util';

const COMPANIES_CSV = 'nest.companies.csv';
const DEFAULT_CREATED_BY_EMAIL = 'hoidanit@gmail.com';

@Injectable()
export class CompaniesCsvLoader implements SeederLoader {
  readonly name = 'companies-csv';
  private readonly logger = new Logger(CompaniesCsvLoader.name);

  constructor(
    @InjectModel(Company.name)
    private companyModel: SoftDeleteModel<CompanyDocument>,
    @InjectModel(User.name)
    private userModel: SoftDeleteModel<UserDocument>,
  ) {}

  async shouldRun(): Promise<boolean> {
    const count = await this.companyModel.countDocuments({});
    return count === 0;
  }

  async run(): Promise<void> {
    const createdByUser = await this.userModel.findOne({
      email: DEFAULT_CREATED_BY_EMAIL,
    });

    const filePath = getSeederFilePath(COMPANIES_CSV);
    const rows = parseCsvFile(filePath);

    const documents = rows.map((row) => {
      const createdBy =
        buildNestedRef(row, 'createdBy') ||
        (createdByUser
          ? { _id: createdByUser._id, email: createdByUser.email }
          : undefined);

      return {
        _id: new Types.ObjectId(row._id),
        name: row.name,
        address: row.address,
        description: row.description,
        logo: row.logo,
        createdBy,
        isDeleted: parseBoolean(row.isDeleted),
        createdAt: parseOptionalDate(row.createdAt),
        updatedAt: parseOptionalDate(row.updatedAt),
      };
    });

    await this.companyModel.insertMany(documents);
    this.logger.log(`Seeded ${documents.length} companies from ${COMPANIES_CSV}`);
  }
}
