import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UserService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateUserDto) {
    // Check if organization exists
    const org = await this.prisma.organization.findUnique({
      where: { id: dto.orgId },
    });

    if (!org) {
      throw new BadRequestException('Organization not found');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(dto.password, 10);

    return this.prisma.user.create({
      data: {
        username: dto.username,
        email: dto.email,
        password: hashedPassword,
        role: dto.role,
        orgId: dto.orgId,
      },
    });
  }

  async findByOrg(orgId: string) {
    return this.prisma.user.findMany({
      where: { orgId },
    });
  }

  async findAll() {
    return this.prisma.user.findMany({
      include: { org: true },
    });
  }
}
