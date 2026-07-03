import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { compare, genSaltSync, hashSync } from 'bcryptjs';
import { Types } from 'mongoose';
import { SoftDeleteModel } from 'soft-delete-plugin-mongoose';
import { User, UserDocument } from 'src/users/schemas/user.schema';
import { CreateUserDto, RegisterUserDto } from './dto/create-user.dto';
import { Company } from 'src/companies/schemas/company.schema';
import { UpdateUserDto } from './dto/update-user.dto';
import { IUser } from 'src/users/users.interface';
import aqp from 'api-query-params';
import { CompanyDocument } from 'src/companies/schemas/company.schema';
import { Role, RoleDocument } from 'src/roles/schemas/role.chema';
import { USER_ROLE } from 'src/databases/sample';
@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name)
    private userModel: SoftDeleteModel<UserDocument>,
    @InjectModel(Company.name)
    private companyModel: SoftDeleteModel<CompanyDocument>,
    @InjectModel(Role.name)
    private roleModel: SoftDeleteModel<RoleDocument>,
  ) {}

  getHashPassword(password: string) {
    const salt = genSaltSync(10);
    const hash = hashSync(password, salt);
    return hash;
  }
  async create(createUserDto: CreateUserDto, userInfo: IUser) {
    const { _id, email } = userInfo;
    const hashPassword = this.getHashPassword(createUserDto.password);
    const user = await this.userModel.findOne({ email: createUserDto.email });
    try {
      const company = await this.companyModel.findOne({
        _id: new Types.ObjectId(createUserDto.company._id.toString()),
      });
      if (!company) {
        throw new BadRequestException(`Company not found`);
      }
    } catch (error) {
      throw new BadRequestException(`Invalid company ID`);
    }

    if (user) {
      throw new BadRequestException(
        ` Email ${createUserDto.email} already exists, please try again with another email`,
      );
    }
    const res = await this.userModel.create({
      ...createUserDto,
      password: hashPassword,
      createdBy: {
        _id,
        email,
      },
    });
    if (res) {
      return {
        _id: res._id,
        createdAt: res.createdAt,
      };
    }
    return {
      data: null,
    };
  }

  async register(registerUserDto: RegisterUserDto) {
    const hashPassword = this.getHashPassword(registerUserDto.password);
    const user = await this.userModel.findOne({ email: registerUserDto.email });
    if (user) {
      throw new BadRequestException(
        ` Email ${registerUserDto.email} already exists, please try again with another email`,
      );
    }
    const role = await this.roleModel.findOne({ name: USER_ROLE });
    const res = await this.userModel.create({
      ...registerUserDto,
      password: hashPassword,
      role: role?._id,
    });
    if (res) {
      return {
        _id: res._id,
        createdAt: res.createdAt,
      };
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
    const totalItems = (await this.userModel.find(filter)).length;
    const totalPages = Math.ceil(totalItems / defaultLimit);
    const result = await this.userModel
      .find(filter)
      .skip(offset)
      .limit(defaultLimit)
      .sort(sort as any)
      .select('-password')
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
  findOne(email: string) {
    return this.userModel
      .findOne({ email })
      .populate({ path: 'role', select: { name: 1 } });
  }
  findOneById(id: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid ID');
    }
    return this.userModel
      .findById(id)
      .select('-password')
      .populate({ path: 'role', select: { _id: 1, name: 1 } });
  }

  async update(updateUserDto: UpdateUserDto, userInfo: IUser) {
    const { _id, email } = userInfo;
    if (!Types.ObjectId.isValid(updateUserDto._id)) {
      throw new BadRequestException('Invalid ID');
    }
    const user = await this.userModel.findOne({ email: updateUserDto.email });
    const company = await this.companyModel.findOne({
      _id: updateUserDto.company._id,
    });
    if (
      !company ||
      !Types.ObjectId.isValid(updateUserDto.company._id.toString()) ||
      company._id.toString() !== updateUserDto.company._id.toString() ||
      !company.name ||
      company.name.toLowerCase() !== updateUserDto.company.name.toLowerCase()
    ) {
      throw new BadRequestException(`Invalid company ID`);
    }
    if (user) {
      throw new BadRequestException(
        ` Email ${updateUserDto.email} already exists, please try again with another email`,
      );
    }
    const res = await this.userModel.findByIdAndUpdate(
      updateUserDto._id,
      {
        ...updateUserDto,
        updatedBy: { _id, email },
      },
      { new: true },
    );
    if (res) {
      return {
        _id: res._id,
        updatedAt: res.updatedAt,
      };
    }
    return {
      data: null,
    };
  }

  async remove(id: string, userInfo: IUser) {
    const { _id, email } = userInfo;
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid ID');
    }
    const user = await this.userModel.findById(id);
    if (user.email === 'admin@gmail.com') {
      throw new BadRequestException('Cannot delete admin user');
    }
    await this.userModel.updateOne({ _id: id }, { deletedBy: { _id, email } });
    const res = await this.userModel.softDelete({ _id: id });
    if (res) {
      return {
        deleted: res.deleted,
      };
    }
    return {
      data: null,
    };
  }
  async checkPassword(
    password: string,
    hashPassword: string,
  ): Promise<boolean> {
    return compare(password, hashPassword);
  }
  updateRefreshToken(_id: string, refreshToken: string) {
    return this.userModel.updateOne({ _id }, { refreshToken });
  }
  findByRefreshToken(refreshToken: string) {
    return this.userModel.findOne({ refreshToken });
  }
}
