import { Controller, Get, Param, UseGuards, Request, Query } from '@nestjs/common';
import { ActivityService } from './activity.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PaginationDto } from '../common/dto/pagination.dto';

@UseGuards(JwtAuthGuard)
@Controller('workflows/:workflowId/activity')
export class ActivityController {
  constructor(private readonly activityService: ActivityService) {}

  @Get()
  getWorkflowActivity(
    @Param('workflowId') workflowId: string,
    @Request() req: any,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.activityService.getWorkflowActivity(workflowId, req.user, paginationDto);
  }
}
