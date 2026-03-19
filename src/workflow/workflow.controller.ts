import {
  Controller,
  Post,
  Get,
  Body,
  UseGuards,
  Request,
  Query,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { WorkflowService } from './workflow.service';
import { CreateWorkflowDto } from './dto/create-workflow.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';

@Controller('workflows')
export class WorkflowController {
  constructor(private readonly workflowService: WorkflowService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  create(@Body() dto: CreateWorkflowDto, @Request() req) {
    return this.workflowService.create(dto, req.user);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @Roles(Role.ADMIN, Role.MEMBER)
  findAll(@Request() req, @Query() paginationDto: PaginationDto) {
    return this.workflowService.findAll(req.user.orgId, paginationDto);
  }
}
