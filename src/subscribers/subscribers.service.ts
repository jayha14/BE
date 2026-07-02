import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateSubscriberDto } from './dto/create-subscriber.dto';
import { UpdateSubscriberDto } from './dto/update-subscriber.dto';
import { IUser } from 'src/users/users.interface';
import { SoftDeleteModel } from 'soft-delete-plugin-mongoose';
import {
  Subscriber,
  SubscriberDocument,
} from 'src/subscribers/schemas/subscriber.schema';
import { InjectModel } from '@nestjs/mongoose';
import aqp from 'api-query-params';
import { Types } from 'mongoose';

@Injectable()
export class SubscribersService {
  constructor(
    @InjectModel(Subscriber.name)
    private subscriberModel: SoftDeleteModel<SubscriberDocument>,
  ) {}
  async create(createSubscriberDto: CreateSubscriberDto, user: IUser) {
    const { _id, email } = user;
    const isExist = await this.subscriberModel.findOne({
      email: createSubscriberDto.email,
    });
    if (isExist) {
      throw new BadRequestException(
        `Email ${createSubscriberDto.email} already exists`,
      );
    }
    const subscriber = await this.subscriberModel.create({
      ...createSubscriberDto,
      createdBy: { _id, email },
    });
    if (subscriber) {
      return {
        _id: subscriber._id,
        createdAt: subscriber.createdAt,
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
    const totalItems = (await this.subscriberModel.find(filter)).length;
    const totalPages = Math.ceil(totalItems / defaultLimit);
    const result = await this.subscriberModel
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
    const subscriber = await this.subscriberModel.findById(id);
    if (subscriber) {
      return subscriber;
    }
    return null;
  }

  async update(
    id: string,
    updateSubscriberDto: UpdateSubscriberDto,
    user: IUser,
  ) {
    const { _id, email } = user;
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid ID');
    }
    const subscriber = await this.subscriberModel.findOneAndUpdate(
      { _id: id },
      { ...updateSubscriberDto, updatedBy: { _id, email } },
      { new: true },
    );
    if (subscriber) {
      return {
        _id: subscriber._id,
        updatedAt: subscriber.updatedAt,
      };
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
    await this.subscriberModel.updateOne(
      { _id: id },
      { deletedBy: { _id, email } },
    );
    const subscriber = await this.subscriberModel.softDelete({ _id: id });
    return subscriber;
  }
}
