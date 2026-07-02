import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { SoftDeleteModel } from 'soft-delete-plugin-mongoose';
import {
  Permission,
  PermissionDocument,
} from 'src/permissions/schemas/permission.chema';
import { SeederLoader } from '../interfaces/seeder-loader.interface';
import { parseCsvFile } from '../utils/csv.util';
import {
  buildNestedRef,
  parseBoolean,
  parseObjectId,
  parseOptionalDate,
} from '../utils/csv-mapper.util';
import { getSeederFilePath } from '../utils/path.util';

const PERMISSIONS_CSV = 'nest.permissions.csv';

@Injectable()
export class PermissionsCsvLoader implements SeederLoader {
  readonly name = 'permissions-csv';
  private readonly logger = new Logger(PermissionsCsvLoader.name);

  constructor(
    @InjectModel(Permission.name)
    private permissionModel: SoftDeleteModel<PermissionDocument>,
  ) {}

  async shouldRun(): Promise<boolean> {
    const count = await this.permissionModel.countDocuments({});
    return count === 0;
  }

  async run(): Promise<void> {
    const rows = parseCsvFile(getSeederFilePath(PERMISSIONS_CSV));

    const documents = rows.map((row) => ({
      _id: parseObjectId(row._id),
      name: row.name,
      apiPath: row.apiPath,
      method: row.method,
      module: row.module,
      createdBy: buildNestedRef(row, 'createdBy'),
      updatedBy: buildNestedRef(row, 'updatedBy'),
      isDeleted: parseBoolean(row.isDeleted),
      createdAt: parseOptionalDate(row.createdAt),
      updatedAt: parseOptionalDate(row.updatedAt),
    }));

    await this.permissionModel.insertMany(documents);
    this.logger.log(
      `Seeded ${documents.length} permissions from ${PERMISSIONS_CSV}`,
    );
  }
}
