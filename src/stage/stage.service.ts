import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateStageDto } from './dto/create-stage.dto';
import { UpdateStageDto } from './dto/update-stage.dto';

@Injectable()
export class StageService {
  constructor(private prisma: PrismaService) {}

  async create(workflowId: string, dto: CreateStageDto, user: any) {
    const workflow = await this.prisma.workflow.findUnique({
      where: { id: workflowId },
    });

    if (!workflow || workflow.orgId !== user.orgId) {
      throw new ForbiddenException('Access denied');
    }

    return this.prisma.stage.create({
      data: {
        name: dto.name,
        description: dto.description,
        workflowId,
      },
    });
  }

  async findAll(workflowId: string, user: any) {
    const workflow = await this.prisma.workflow.findUnique({
      where: { id: workflowId },
    });

    if (!workflow || workflow.orgId !== user.orgId) {
      throw new ForbiddenException('Access denied');
    }

    return this.prisma.stage.findMany({ where: { workflowId } });
  }

  async update(stageId: string, dto: UpdateStageDto, user: any) {
    const stage = await this.prisma.stage.findUnique({
      where: { id: stageId },
      include: { workflow: true },
    });

    if (!stage) throw new NotFoundException('Stage not found');

    if (stage.workflow.orgId !== user.orgId) {
      throw new ForbiddenException('Access denied');
    }

    return this.prisma.stage.update({
      where: { id: stageId },
      data: dto,
    });
  }

  async remove(stageId: string, user: any) {
    const stage = await this.prisma.stage.findUnique({
      where: { id: stageId },
      include: { workflow: true },
    });

    if (!stage) throw new NotFoundException('Stage not found');

    if (stage.workflow.orgId !== user.orgId) {
      throw new ForbiddenException('Access denied');
    }

    await this.prisma.stage.delete({ where: { id: stageId } });

    return { message: 'Stage deleted successfully' };
  }
}
