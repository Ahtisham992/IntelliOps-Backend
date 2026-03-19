import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
  Request,
  Query,
} from '@nestjs/common';
import { StageService } from './stage.service';
import { CreateStageDto } from './dto/create-stage.dto';
import { UpdateStageDto } from './dto/update-stage.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { PaginationDto } from '../common/dto/pagination.dto';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('workflows/:workflowId/stages')
export class StageController {
  constructor(private stageService: StageService) {}

  @Post()
  @Roles(Role.ADMIN)
  create(
    @Param('workflowId') workflowId: string,
    @Body() dto: CreateStageDto,
    @Request() req: any,
  ) {
    return this.stageService.create(workflowId, dto, req.user);
  }

  @Get()
  @Roles(Role.ADMIN, Role.MEMBER)
  findAll(@Param('workflowId') workflowId: string, @Request() req: any, @Query() paginationDto: PaginationDto) {
    return this.stageService.findAll(workflowId, req.user, paginationDto);
  }

  @Patch(':stageId')
  @Roles(Role.ADMIN)
  update(
    @Param('stageId') stageId: string,
    @Body() dto: UpdateStageDto,
    @Request() req: any,
  ) {
    return this.stageService.update(stageId, dto, req.user);
  }

  @Delete(':stageId')
  @Roles(Role.ADMIN)
  remove(@Param('stageId') stageId: string, @Request() req: any) {
    return this.stageService.remove(stageId, req.user);
  }
}
