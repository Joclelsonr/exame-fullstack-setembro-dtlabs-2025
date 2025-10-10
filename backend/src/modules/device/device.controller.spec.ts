import { Test, TestingModule } from '@nestjs/testing';
import { DeviceController } from './device.controller';
import { AuthGuard } from '../auth/guard/auth.guard';
import { ExecutionContext } from '@nestjs/common';
import { DeviceService } from './device.service';
import { Request } from 'express';

import type { CreateDeviceDto } from './dto/create-device.dto';

const mockDeviceService = {
  create: jest.fn(),
  findAll: jest.fn(),
  findOne: jest.fn(),
  update: jest.fn(),
  remove: jest.fn(),
};

const mockAuthGuard = {
  canActivate: jest.fn((context: ExecutionContext) => {
    const request: Request = context.switchToHttp().getRequest();
    request.user = {
      id: 'user-123',
      name: null,
      email: 'user@example.com',
      password: 'hashedpassword',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    return true;
  }),
};

describe('DeviceController', () => {
  let controller: DeviceController;
  let service: DeviceService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DeviceController],
      providers: [{ provide: DeviceService, useValue: mockDeviceService }],
    })
      .overrideGuard(AuthGuard)
      .useValue(mockAuthGuard)
      .compile();

    controller = module.get<DeviceController>(DeviceController);
    service = module.get<DeviceService>(DeviceService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    const createDeviceDto: CreateDeviceDto = {
      name: 'My Device',
      description: 'This is my device',
    };

    it('should call deviceService.create with correct params', async () => {
      const req = {
        user: { id: 'user-123' },
        headers: { 'x-forwarded-for': ['192.168.1.1'] },
      } as unknown as Request;

      await controller.create(req, createDeviceDto);

      expect(mockDeviceService.create).toHaveBeenCalledWith(
        'user-123',
        '192.168.1.1',
        createDeviceDto,
      );
    });

    it('should call deviceService.create with null ip if no header present', async () => {
      const req = {
        user: { id: 'user-123' },
        headers: {},
      } as unknown as Request;

      await controller.create(req, createDeviceDto);

      expect(mockDeviceService.create).toHaveBeenCalledWith(
        'user-123',
        null,
        createDeviceDto,
      );
    });
  });

  describe('findAll', () => {
    it('should call deviceService.findAll with userId', async () => {
      const req = { user: { id: 'user-123' } } as unknown as Request;

      (service.findAll as jest.Mock).mockResolvedValueOnce([
        'device1',
        'device2',
      ]);

      const result = await controller.findAll(req);

      expect(mockDeviceService.findAll).toHaveBeenCalledWith('user-123');
      expect(result).toEqual(['device1', 'device2']);
    });
  });

  describe('findOne', () => {
    it('should call deviceService.findOne with userId and uuid', async () => {
      const req = { user: { id: 'user-123' } } as unknown as Request;

      (service.findOne as jest.Mock).mockResolvedValueOnce('device-1');

      const result = await controller.findOne('uuid-1', req);

      expect(mockDeviceService.findOne).toHaveBeenCalledWith(
        'user-123',
        'uuid-1',
      );
      expect(result).toBe('device-1');
    });
  });

  describe('update', () => {
    it('should call deviceService.update with correct params', async () => {
      const createDeviceDto: CreateDeviceDto = {
        name: 'My Device Updated',
        description: 'This is my device updated',
      };
      const req = { user: { id: 'user-123' } } as unknown as Request;

      (service.update as jest.Mock).mockResolvedValueOnce('updated-device');

      const result = await controller.update('uuid-1', req, createDeviceDto);

      expect(mockDeviceService.update).toHaveBeenCalledWith(
        'user-123',
        'uuid-1',
        createDeviceDto,
      );
      expect(result).toBe('updated-device');
    });
  });

  describe('remove', () => {
    it('should call deviceService.remove with userId and uuid', async () => {
      const req = { user: { id: 'user-123' } } as unknown as Request;

      (service.remove as jest.Mock).mockResolvedValueOnce('deleted');

      const result = await controller.remove('uuid-1', req);

      expect(mockDeviceService.remove).toHaveBeenCalledWith(
        'user-123',
        'uuid-1',
      );
      expect(result).toBe('deleted');
    });
  });
});
