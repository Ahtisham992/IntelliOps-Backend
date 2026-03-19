import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateStageDto } from './dto/create-stage.dto';
import { UpdateStageDto } from './dto/update-stage.dto';
import { PaginationDto } from '../common/dto/pagination.dto';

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

  async findAll(workflowId: string, user: any, paginationDto?: PaginationDto) {
    const workflow = await this.prisma.workflow.findUnique({
      where: { id: workflowId },
    });

    if (!workflow || workflow.orgId !== user.orgId) {
      throw new ForbiddenException('Access denied');
    }

    const page = paginationDto?.page || 1;
    const limit = paginationDto?.limit || 10;
    const skip = (page - 1) * limit;

    const [data, total] = await this.prisma.$transaction([
      this.prisma.stage.findMany({ where: { workflowId }, skip, take: limit }),
      this.prisma.stage.count({ where: { workflowId } }),
    ]);

    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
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
