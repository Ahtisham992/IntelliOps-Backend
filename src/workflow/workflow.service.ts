import { Injectable, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateWorkflowDto } from './dto/create-workflow.dto';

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

  async findAll(orgId: string) {
    return this.prisma.workflow.findMany({
      where: { orgId },
      include: { stages: true, tasks: true },
    });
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
