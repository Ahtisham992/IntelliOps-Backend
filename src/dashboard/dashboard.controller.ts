import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('org-stats')
  getOrgStats(@Request() req: any) {
    return this.dashboardService.getOrgStats(req.user.orgId);
  }

  @Get('user-stats')
  getUserStats(@Request() req: any) {
    return this.dashboardService.getUserStats(req.user.id);
  }
}
