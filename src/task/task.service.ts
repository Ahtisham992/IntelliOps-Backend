import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { CompleteTaskDto } from './dto/complete-task.dto';

@Injectable()
export class TaskService {
  constructor(private prisma: PrismaService) {}

  async create(workflowId: string, dto: CreateTaskDto, user: any) {
    const workflow = await this.prisma.workflow.findUnique({
      where: { id: workflowId },
    });

    if (!workflow || workflow.orgId !== user.orgId) {
      throw new ForbiddenException('Access denied');
    }

    return this.prisma.task.create({
      data: {
        name: dto.name,
        description: dto.description,
        workflowId,
        assignedUserId: dto.assignedUserId,
        stageId: dto.stageId,
        assignedDate: dto.assignedUserId ? new Date() : null,
      },
    });
  }

  async findAllByWorkflow(workflowId: string, user: any) {
    const workflow = await this.prisma.workflow.findUnique({
      where: { id: workflowId },
    });

    if (!workflow || workflow.orgId !== user.orgId) {
      throw new ForbiddenException('Access denied');
    }

    return this.prisma.task.findMany({
      where: { workflowId },
      include: { assignedUser: true, stage: true, activityEvents: true },
    });
  }

  async findAllByUser(userId: string) {
    return this.prisma.task.findMany({
      where: { assignedUserId: userId },
      include: { workflow: true, stage: true, activityEvents: true },
    });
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

    return updatedTask;
  }
}
