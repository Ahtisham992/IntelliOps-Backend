import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getOrgStats(orgId: string) {
    const totalWorkflows = await this.prisma.workflow.count({ where: { orgId } });
    
    // Total tasks in the organization's workflows
    const totalTasks = await this.prisma.task.count({
      where: { workflow: { orgId } },
    });

    const completedTasks = await this.prisma.task.count({
      where: { workflow: { orgId }, completedAt: { not: null } },
    });

    const pendingTasks = totalTasks - completedTasks;

    const totalMembers = await this.prisma.user.count({
      where: { orgId },
    });

    return {
      totalWorkflows,
      totalTasks,
      completedTasks,
      pendingTasks,
      totalMembers,
      completionRate: totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100),
    };
  }

  async getUserStats(userId: string) {
    const totalTasks = await this.prisma.task.count({
      where: { assignedUserId: userId },
    });

    const completedTasks = await this.prisma.task.count({
      where: { assignedUserId: userId, completedAt: { not: null } },
    });

    const pendingTasks = totalTasks - completedTasks;

    return {
      totalTasks,
      completedTasks,
      pendingTasks,
      completionRate: totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100),
    };
  }
}
