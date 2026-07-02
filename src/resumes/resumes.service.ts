import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateResumeDto, CreateUserCvDto } from './dto/create-resume.dto';
import { UpdateResumeDto } from './dto/update-resume.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Resume, ResumeDocument } from 'src/resumes/schemas/resume.chema';
import { IUser } from 'src/users/users.interface';
import aqp from 'api-query-params';
import { SoftDeleteModel } from 'soft-delete-plugin-mongoose';

@Injectable()
export class ResumesService {
  constructor(
    @InjectModel(Resume.name)
    private resumeModel: SoftDeleteModel<ResumeDocument>,
  ) {}
  async create(createResumeDto: CreateResumeDto, user: IUser) {
    const { _id, email } = user;
    const newResume = await this.resumeModel.create({
      ...createResumeDto,
      userId: _id,
      email: email,
      status: 'pending',
      history: [
        {
          status: 'pending',
          updatedAt: new Date(),
          updatedBy: { _id, email },
        },
      ],
      createdBy: { _id, email },
    });
    if (newResume) {
      return {
        _id: newResume._id,
        createdAt: newResume.createdAt,
      };
    }
    return null;
  }

  async findAll(page: number, limit: number, qs: string) {
    const { filter, sort, projection, population } = aqp(qs);
    delete filter.current;
    delete filter.pageSize;

    const offset = (+page - 1) * +limit;
    const defaultLimit = +limit ? +limit : 10;
    const totalItems = (await this.resumeModel.find(filter)).length;
    const totalPages = Math.ceil(totalItems / defaultLimit);
    const result = await this.resumeModel
      .find(filter)
      .skip(offset)
      .limit(defaultLimit)
      .sort(sort as any)
      .populate(population)
      .select(projection as any)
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
    const resume = await this.resumeModel.findById(id);
    if (!resume) {
      throw new NotFoundException('Resume not found');
    }
    return { resume };
  }

  async update(id: string, updateResumeDto: UpdateResumeDto, user: IUser) {
    const { _id, email } = user;
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid ID');
    }
    const resume = await this.resumeModel.updateOne(
      { _id: id },
      {
        ...updateResumeDto,
        status: updateResumeDto.status,
        updatedBy: { _id, email },
        $push: {
          history: {
            status: updateResumeDto.status,
            updatedAt: new Date(),
            updatedBy: { _id, email },
          },
        },
      },
      { new: true },
    );
    if (resume) {
      return { resume };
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
    await this.resumeModel.updateOne(
      { _id: id },
      { deletedBy: { _id, email } },
    );
    return await this.resumeModel.softDelete({ _id: id });
  }

  async findByUser(user: IUser) {
    const { _id } = user;
    const resume = await this.resumeModel
      .find({ userId: _id })
      .sort('-createdAt')
      .populate([
        {
          path: 'companyId',
          select: { name: 1 },
        },
        {
          path: 'jobId',
          select: { name: 1 },
        },
      ]);
    if (!resume) {
      throw new NotFoundException('Resume not found');
    }
    return resume;
  }
}
