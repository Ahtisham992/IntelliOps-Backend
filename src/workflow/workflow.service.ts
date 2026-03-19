import { Injectable, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateWorkflowDto } from './dto/create-workflow.dto';
import { PaginationDto } from '../common/dto/pagination.dto';

@Injectable()
export class WorkflowService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateWorkflowDto, user: any) {
    return this.prisma.workflow.create({
      data: {
        name: dto.name,
        orgId: user.orgId,
      },
    });
  }

  async findAll(orgId: string, paginationDto?: PaginationDto) {
    const page = paginationDto?.page || 1;
    const limit = paginationDto?.limit || 10;
    const skip = (page - 1) * limit;

    const [data, total] = await this.prisma.$transaction([
      this.prisma.workflow.findMany({
        where: { orgId },
        include: { stages: true, tasks: true },
        skip,
        take: limit,
      }),
      this.prisma.workflow.count({ where: { orgId } }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string, user: any) {
    const workflow = await this.prisma.workflow.findUnique({
      where: { id },
    });

    if (!workflow || workflow.orgId !== user.orgId) {
      throw new ForbiddenException('Access denied');
    }

    return workflow;
  }
}
