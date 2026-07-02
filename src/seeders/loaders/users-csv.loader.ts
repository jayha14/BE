import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { SoftDeleteModel } from 'soft-delete-plugin-mongoose';
import { User, UserDocument } from 'src/users/schemas/user.schema';
import { SeederLoader } from '../interfaces/seeder-loader.interface';
import { parseCsvFile } from '../utils/csv.util';
import {
  parseBoolean,
  parseObjectId,
  parseOptionalDate,
} from '../utils/csv-mapper.util';
import { getSeederFilePath } from '../utils/path.util';

const USERS_CSV = 'nest.users.csv';

@Injectable()
export class UsersCsvLoader implements SeederLoader {
  readonly name = 'users-csv';
  private readonly logger = new Logger(UsersCsvLoader.name);

  constructor(
    @InjectModel(User.name)
    private userModel: SoftDeleteModel<UserDocument>,
  ) {}

  async shouldRun(): Promise<boolean> {
    const count = await this.userModel.countDocuments({});
    return count === 0;
  }

  async run(): Promise<void> {
    const rows = parseCsvFile(getSeederFilePath(USERS_CSV));

    const documents = rows.map((row) => ({
      _id: parseObjectId(row._id),
      name: row.name,
      email: row.email,
      password: row.password,
      age: row.age ? Number(row.age) : undefined,
      gender: row.gender,
      address: row.address,
      role: parseObjectId(row.role),
      refreshToken: row.refreshToken || undefined,
      isDeleted: parseBoolean(row.isDeleted),
      createdAt: parseOptionalDate(row.createdAt),
      updatedAt: parseOptionalDate(row.updatedAt),
    }));

    await this.userModel.insertMany(documents);
    this.logger.log(`Seeded ${documents.length} users from ${USERS_CSV}`);
  }
}
