import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { CompleteTaskDto } from './dto/complete-task.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { EventsGateway } from '../events/events.gateway';

@Injectable()
export class TaskService {
  constructor(
    private prisma: PrismaService,
    private eventsGateway: EventsGateway,
  ) {}

  async create(workflowId: string, dto: CreateTaskDto, user: any) {
    const workflow = await this.prisma.workflow.findUnique({
      where: { id: workflowId },
    });

    if (!workflow || workflow.orgId !== user.orgId) {
      throw new ForbiddenException('Access denied');
    }

    const task = await this.prisma.task.create({
      data: {
        name: dto.name,
        description: dto.description,
        workflowId,
        assignedUserId: dto.assignedUserId,
        stageId: dto.stageId,
        assignedDate: dto.assignedUserId ? new Date() : null,
      },
    });

    this.eventsGateway.notifyTaskCreated(task);

    return task;
  }

  async findAllByWorkflow(workflowId: string, user: any, paginationDto?: PaginationDto) {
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
      this.prisma.task.findMany({
        where: { workflowId },
        include: { assignedUser: true, stage: true, activityEvents: true },
        skip,
        take: limit,
      }),
      this.prisma.task.count({ where: { workflowId } }),
    ]);

    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findAllByUser(userId: string, paginationDto?: PaginationDto) {
    const page = paginationDto?.page || 1;
    const limit = paginationDto?.limit || 10;
    const skip = (page - 1) * limit;

    const [data, total] = await this.prisma.$transaction([
      this.prisma.task.findMany({
        where: { assignedUserId: userId },
        include: { workflow: true, stage: true, activityEvents: true },
        skip,
        take: limit,
      }),
      this.prisma.task.count({ where: { assignedUserId: userId } }),
    ]);

    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async update(taskId: string, dto: UpdateTaskDto, user: any) {
    const task = await this.prisma.task.findUnique({
      where: { id: taskId },
      include: { workflow: true },
    });
    if (!task) throw new NotFoundException('Task not found');

    if (!task || task.workflow.orgId !== user.orgId) {
      throw new ForbiddenException('Access denied');
    }

    const updateData: any = { ...dto };

    // If assignedUserId is being set, automatically set assignedDate
    if (dto.assignedUserId && !task.assignedUserId) {
      updateData.assignedDate = new Date();
    }

    return this.prisma.task.update({ where: { id: taskId }, data: updateData });
  }

  async completeTask(
    taskId: string,
    userId: string,
    dto: CompleteTaskDto = {},
  ) {
    const task = await this.prisma.task.findUnique({ where: { id: taskId } });
    if (!task) throw new NotFoundException('Task not found');

    if (task.assignedUserId !== userId)
      throw new ForbiddenException('Not your task');

    const completedAt = dto.completedAt
      ? new Date(dto.completedAt)
      : new Date();

    // Update task as completed
    const updatedTask = await this.prisma.task.update({
      where: { id: taskId },
      data: { completedAt },
    });

    // Create activity event
    await this.prisma.activityEvent.create({
      data: {
        taskId,
        type: 'TASK_COMPLETED',
        message: `Task marked completed by user`,
      },
    });

    this.eventsGateway.notifyTaskUpdated(taskId, updatedTask.stageId || '');

    return updatedTask;
  }
}
