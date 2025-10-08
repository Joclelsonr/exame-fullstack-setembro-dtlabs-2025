import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { DbService } from '../db/db.service';

import type { CreateDeviceDto } from './dto/create-device.dto';
import type { UpdateDeviceDto } from './dto/update-device.dto';

@Injectable()
export class DeviceService {
  constructor(private readonly dbService: DbService) {}

  async create(
    userId: string,
    ipAddress: string | null,
    createDeviceDto: CreateDeviceDto,
  ) {
    try {
      return await this.dbService.device.create({
        data: {
          ...createDeviceDto,
          uuid: crypto.randomUUID(),
          sn: this.generate12DigitId(),
          location: ipAddress,
          userId,
        },
      });
    } catch (error) {
      throw new InternalServerErrorException('Failed to create device', {
        cause: error,
      });
    }
  }

  async findAll(userId: string) {
    try {
      return await this.dbService.device.findMany({ where: { userId } });
    } catch (error) {
      throw new InternalServerErrorException('Failed to fetch devices', {
        cause: error,
      });
    }
  }

  async findByUuid(uuid: string) {
    try {
      return await this.dbService.device.findUnique({ where: { uuid } });
    } catch (error) {
      throw new InternalServerErrorException('Failed to fetch device', {
        cause: error,
      });
    }
  }

  async findOne(userId: string, uuid: string) {
    const device = await this.findByUuid(uuid);
    if (!device || device.userId !== userId) {
      throw new InternalServerErrorException(
        'Device not found or access denied',
      );
    }
    try {
      return await this.dbService.device.findUnique({
        where: { userId, uuid },
      });
    } catch (error) {
      throw new InternalServerErrorException('Failed to fetch device', {
        cause: error,
      });
    }
  }

  async update(userId: string, uuid: string, updateDeviceDto: UpdateDeviceDto) {
    const device = await this.findByUuid(uuid);
    if (!device || device.userId !== userId) {
      throw new InternalServerErrorException(
        'Device not found or access denied',
      );
    }
    try {
      return await this.dbService.device.update({
        where: { userId, uuid },
        data: updateDeviceDto,
      });
    } catch (error) {
      throw new InternalServerErrorException('Failed to update device', {
        cause: error,
      });
    }
  }

  async remove(userId: string, uuid: string) {
    const device = await this.findByUuid(uuid);
    if (!device || device.userId !== userId) {
      throw new InternalServerErrorException(
        'Device not found or access denied',
      );
    }
    try {
      return await this.dbService.device.delete({ where: { userId, uuid } });
    } catch (error) {
      throw new InternalServerErrorException('Failed to delete device', {
        cause: error,
      });
    }
  }

  generate12DigitId() {
    return Math.random().toString().slice(2, 14).padEnd(12, '0');
  }
}
