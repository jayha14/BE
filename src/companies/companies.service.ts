import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import aqp from 'api-query-params';
import { Types } from 'mongoose';
import { SoftDeleteModel } from 'soft-delete-plugin-mongoose';
import { Company, CompanyDocument } from 'src/companies/schemas/company.schema';
import { IUser } from 'src/users/users.interface';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
@Injectable()
export class CompaniesService {
  constructor(
    @InjectModel(Company.name)
    private companyModel: SoftDeleteModel<CompanyDocument>,
  ) {}

  async create(createCompanyDto: CreateCompanyDto, userInfo: IUser) {
    const { _id, email } = userInfo;
    const res = await this.companyModel.create({
      ...createCompanyDto,
      createdBy: { _id, email },
    });
    if (res) {
      return { data: res };
    }
    return {
      message: 'Company created failed',
      success: false,
    };
  }

  async findAll(page: number, limit: number, qs: string) {
    const { filter, sort, projection, population } = aqp(qs);
    delete filter.current;
    delete filter.pageSize;

    const offset = (+page - 1) * +limit;
    const defaultLimit = +limit ? +limit : 10;
    const totalItems = (await this.companyModel.find(filter)).length;
    const totalPages = Math.ceil(totalItems / defaultLimit);

    const result = await this.companyModel
      .find(filter)
      .skip(offset)
      .limit(defaultLimit)
      .sort(sort as any)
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

  findOne(id: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid ID');
    }
    return this.companyModel.findById(id);
  }

  async update(
    id: string,
    updateCompanyDto: UpdateCompanyDto,
    userInfo: IUser,
  ) {
    const { _id, email } = userInfo;
    const res = await this.companyModel.updateOne(
      { _id: new Types.ObjectId(id) },
      {
        ...updateCompanyDto,
        updatedBy: { _id, email },
      },
      { new: true },
    );
    if (res) {
      return res;
    }
    return {
      message: 'Company updated failed',
      success: false,
    };
  }

  async remove(id: string, userInfo: IUser) {
    const { _id, email } = userInfo;
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid ID');
    }
    await this.companyModel.findByIdAndUpdate(id, {
      isDeleted: true,
      deletedBy: { _id, email },
    });
    const res = await this.companyModel.softDelete({ _id: id });
    if (res) {
      return {
        message: 'Company deleted successfully',
        success: true,
        data: res,
      };
    }
    return {
      message: 'Company deleted failed',
      success: false,
    };
  }
}
