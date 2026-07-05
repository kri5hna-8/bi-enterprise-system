import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class PermissionsService {
  constructor(private prisma: PrismaService) {}

  async create(createPermissionDto: any) {
    const existingPermission = await this.prisma.permission.findFirst({
      where: {
        OR: [
          { name: createPermissionDto.name },
          { resource: createPermissionDto.resource, action: createPermissionDto.action },
        ],
      },
    });

    if (existingPermission) {
      throw new ConflictException('Permission already exists');
    }

    return this.prisma.permission.create({
      data: createPermissionDto,
    });
  }

  async findAll() {
    return this.prisma.permission.findMany({
      orderBy: ['resource', 'action'],
    });
  }

  async findOne(id: string) {
    const permission = await this.prisma.permission.findUnique({
      where: { id },
    });

    if (!permission) {
      throw new NotFoundException('Permission not found');
    }

    return permission;
  }

  async update(id: string, updatePermissionDto: any) {
    await this.findOne(id);

    return this.prisma.permission.update({
      where: { id },
      data: updatePermissionDto,
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    await this.prisma.rolePermission.deleteMany({
      where: { permissionId: id },
    });

    await this.prisma.permission.delete({ where: { id } });

    return { message: 'Permission deleted successfully' };
  }
}