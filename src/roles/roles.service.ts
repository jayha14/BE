import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { InjectModel } from '@nestjs/mongoose';
import { SoftDeleteModel } from 'soft-delete-plugin-mongoose';
import { Role, RoleDocument } from 'src/roles/schemas/role.chema';
import { IUser } from 'src/users/users.interface';
import { Types } from 'mongoose';
import aqp from 'api-query-params';
import { ADMIN_ROLE } from 'src/databases/sample';

@Injectable()
export class RolesService {
  constructor(
    @InjectModel(Role.name)
    private roleModel: SoftDeleteModel<RoleDocument>,
  ) {}
  async create(createRoleDto: CreateRoleDto, user: IUser) {
    const { _id, email } = user;
    const isExist = await this.roleModel.findOne({ name: createRoleDto.name });
    if (isExist) {
      throw new BadRequestException(
        `Role ${createRoleDto.name} already exists`,
      );
    }
    const role = await this.roleModel.create({
      ...createRoleDto,
      createdBy: { _id, email },
    });
    if (role) {
      return role;
    }
    return {
      data: null,
    };
  }

  async findAll(page: number, limit: number, qs: string) {
    const { filter, sort, projection, population } = aqp(qs);
    delete filter.current;
    delete filter.pageSize;

    const offset = (+page - 1) * +limit;
    const defaultLimit = +limit ? +limit : 10;
    const totalItems = (await this.roleModel.find(filter)).length;
    const totalPages = Math.ceil(totalItems / defaultLimit);
    const result = await this.roleModel
      .find(filter)
      .skip(offset)
      .limit(defaultLimit)
      .sort(sort as any)
      .select(projection as any)
      .populate(population)
      .exec();
    return {
      meta: {
        current: +page,
        pageSize: +limit,
        pages: totalPages,
        total: totalItems,
      },
      result,
    };
  }

  async findOne(id: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid ID');
    }
    const role = await this.roleModel.findById(id).populate({
      path: 'permissions',
      select: { _id: 1, name: 1, apiPath: 1, method: 1, module: 1 },
    });
    if (!role) {
      throw new NotFoundException('Role not found');
    }
    return role;
  }

  async update(id: string, updateRoleDto: UpdateRoleDto, user: IUser) {
    const { _id, email } = user;
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid ID');
    }
    const role = await this.roleModel.updateOne(
      { _id: id },
      { ...updateRoleDto, updatedBy: { _id, email } },
      { new: true },
    );
    if (role) {
      return role;
    }
    return {
      data: null,
    };
  }

  async remove(id: string, user: IUser) {
    const { _id, email } = user;
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid ID');
    }
    const role = await this.roleModel.findById(id);
    if (role.name === ADMIN_ROLE) {
      throw new BadRequestException('Cannot delete admin role');
    }
    await this.roleModel.updateOne({ _id: id }, { deletedBy: { _id, email } });
    const res = await this.roleModel.softDelete({ _id: id });
    if (res) {
      return {
        deleted: res.deleted,
      };
    }
    return {
      data: null,
    };
  }
}
