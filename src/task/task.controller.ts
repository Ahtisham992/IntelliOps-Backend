import {
  Controller,
  Post,
  Get,
  Patch,
  Param,
  Body,
  UseGuards,
  Request,
  Query,
} from '@nestjs/common';
import { TaskService } from './task.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { CompleteTaskDto } from './dto/complete-task.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { PaginationDto } from '../common/dto/pagination.dto';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class TaskController {
  constructor(private taskService: TaskService) {}

  // Admin creates task
  @Post('workflows/:workflowId/tasks')
  @Roles(Role.ADMIN)
  create(
    @Param('workflowId') workflowId: string,
    @Body() dto: CreateTaskDto,
    @Request() req: any,
  ) {
    return this.taskService.create(workflowId, dto, req.user);
  }

  // Get all tasks in workflow (Admin + Member)
  @Get('workflows/:workflowId/tasks')
  findAllByWorkflow(
    @Param('workflowId') workflowId: string,
    @Request() req: any,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.taskService.findAllByWorkflow(workflowId, req.user, paginationDto);
  }

  // Member sees their tasks
  @Get('tasks/me')
  findMyTasks(@Request() req, @Query() paginationDto: PaginationDto) {
    return this.taskService.findAllByUser(req.user.id, paginationDto);
  }

  // Admin updates task
  @Patch('tasks/:taskId')
  @Roles(Role.ADMIN)
  update(
    @Param('taskId') taskId: string,
    @Body() dto: UpdateTaskDto,
    @Request() req: any,
  ) {
    return this.taskService.update(taskId, dto, req.user);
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
