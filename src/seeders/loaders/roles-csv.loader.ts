import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { SoftDeleteModel } from 'soft-delete-plugin-mongoose';
import { Role, RoleDocument } from 'src/roles/schemas/role.chema';
import { SeederLoader } from '../interfaces/seeder-loader.interface';
import { parseCsvFile } from '../utils/csv.util';
import {
  collectObjectIds,
  parseBoolean,
  parseObjectId,
  parseOptionalDate,
} from '../utils/csv-mapper.util';
import { getSeederFilePath } from '../utils/path.util';

const ROLES_CSV = 'nest.roles.csv';

@Injectable()
export class RolesCsvLoader implements SeederLoader {
  readonly name = 'roles-csv';
  private readonly logger = new Logger(RolesCsvLoader.name);

  constructor(
    @InjectModel(Role.name)
    private roleModel: SoftDeleteModel<RoleDocument>,
  ) {}

  async shouldRun(): Promise<boolean> {
    const count = await this.roleModel.countDocuments({});
    return count === 0;
  }

  async run(): Promise<void> {
    const rows = parseCsvFile(getSeederFilePath(ROLES_CSV));

    const documents = rows.map((row) => ({
      _id: parseObjectId(row._id),
      name: row.name,
      description: row.description,
      isActive: parseBoolean(row.isActive),
      permissions: collectObjectIds(row, 'permissions'),
      isDeleted: parseBoolean(row.isDeleted),
      createdAt: parseOptionalDate(row.createdAt),
      updatedAt: parseOptionalDate(row.updatedAt),
    }));

    await this.roleModel.insertMany(documents);
    this.logger.log(`Seeded ${documents.length} roles from ${ROLES_CSV}`);
  }
}
