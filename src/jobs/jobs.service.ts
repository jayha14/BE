import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateJobDto } from './dto/create-job.dto';
import { UpdateJobDto } from './dto/update-job.dto';
import { IUser } from 'src/users/users.interface';
import { SoftDeleteModel } from 'soft-delete-plugin-mongoose';
import { Job, JobDocument } from 'src/jobs/schemas/job.schema';
import { InjectModel } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import aqp from 'api-query-params';

@Injectable()
export class JobsService {
  constructor(
    @InjectModel(Job.name)
    private jobModel: SoftDeleteModel<JobDocument>,
  ) {}
  async create(createJobDto: CreateJobDto, user: IUser) {
    const { _id, email } = user;
    const job = await this.jobModel.create({
      ...createJobDto,
      createdBy: { _id, email },
    });
    if (job) {
      return { _id: job._id, createdAt: job.createdAt };
    }
    return null;
  }

  async findAll(page: number, limit: number, qs: string) {
    const { filter, sort, projection, population } = aqp(qs);
    delete filter.current;
    delete filter.pageSize;

    const offset = (+page - 1) * +limit;
    const defaultLimit = +limit ? +limit : 10;
    const totalItems = (await this.jobModel.find(filter)).length;
    const totalPages = Math.ceil(totalItems / defaultLimit);
    const result = await this.jobModel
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

  async findOne(id: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid ID');
    }
    const job = await this.jobModel.findById(id);
    if (!job) {
      throw new NotFoundException('Job not found');
    }
    return { job };
  }

  async update(id: string, updateJobDto: UpdateJobDto, user: IUser) {
    const { _id, email } = user;
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid ID');
    }
    const job = await this.jobModel.updateOne(
      { _id: id },
      {
        ...updateJobDto,
        updatedBy: { _id, email },
      },
      { new: true },
    );
    if (job) {
      return { job };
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
    const job = await this.jobModel.findByIdAndUpdate(
      id,
      { isDeleted: true, deletedBy: { _id, email }, deletedAt: new Date() },
      { new: true },
    );
    if (job) {
      return { _id: job._id, deletedAt: job.deletedAt };
    }
    return {
      data: null,
    };
  }
}
