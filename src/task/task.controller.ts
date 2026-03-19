import {
  Controller,
  Post,
  Get,
  Patch,
  Param,
  Body,
  UseGuards,
  Request,
} from '@nestjs/common';
import { TaskService } from './task.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { CompleteTaskDto } from './dto/complete-task.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class TaskController {
  constructor(private taskService: TaskService) {}

  // Admin creates task
  @Post('workflows/:workflowId/tasks')
  @Roles(Role.ADMIN)
  create(@Param('workflowId') workflowId: string, @Body() dto: CreateTaskDto) {
    return this.taskService.create(workflowId, dto);
  }

  // Get all tasks in workflow (Admin + Member)
  @Get('workflows/:workflowId/tasks')
  findAllByWorkflow(@Param('workflowId') workflowId: string) {
    return this.taskService.findAllByWorkflow(workflowId);
  }

  // Member sees their tasks
  @Get('tasks/me')
  findMyTasks(@Request() req) {
    return this.taskService.findAllByUser(req.user.id);
  }

  // Admin updates task
  @Patch('tasks/:taskId')
  @Roles(Role.ADMIN)
  update(@Param('taskId') taskId: string, @Body() dto: UpdateTaskDto) {
    return this.taskService.update(taskId, dto);
  }

  // Member marks task completed
  @Patch('tasks/:taskId/complete')
  @Roles(Role.MEMBER)
  complete(
    @Param('taskId') taskId: string,
    @Request() req,
    @Body() dto: CompleteTaskDto,
  ) {
    return this.taskService.completeTask(taskId, req.user.id, dto);
  }
}
