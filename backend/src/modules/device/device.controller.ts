import {
  Req,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Controller,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { AuthGuard } from '../auth/guard/auth.guard';
import { DeviceService } from './device.service';

import type { CreateDeviceDto } from './dto/create-device.dto';
import type { UpdateDeviceDto } from './dto/update-device.dto';

@UseGuards(AuthGuard)
@Controller('device')
export class DeviceController {
  constructor(private readonly deviceService: DeviceService) {}

  @Post()
  create(@Req() req: Request, @Body() createDeviceDto: CreateDeviceDto) {
    const userId = req.user?.id as string;
    const forwarded: string[] = req.headers['x-forwarded-for'] as string[];
    const ipAddress = forwarded && forwarded.length > 0 ? forwarded[0] : null;
    return this.deviceService.create(userId, ipAddress, createDeviceDto);
  }

  @Get()
  findAll(@Req() req: Request) {
    const userId = req.user?.id as string;
    return this.deviceService.findAll(userId);
  }

  @Get(':uuid')
  findOne(@Param('uuid') uuid: string, @Req() req: Request) {
    const userId = req.user?.id as string;
    return this.deviceService.findOne(userId, uuid);
  }

  @Patch(':uuid')
  update(
    @Param('uuid') uuid: string,
    @Req() req: Request,
    @Body() updateDeviceDto: UpdateDeviceDto,
  ) {
    const userId = req.user?.id as string;
    return this.deviceService.update(userId, uuid, updateDeviceDto);
  }

  @Delete(':uuid')
  remove(@Param('uuid') uuid: string, @Req() req: Request) {
    const userId = req.user?.id as string;
    return this.deviceService.remove(userId, uuid);
  }
}
