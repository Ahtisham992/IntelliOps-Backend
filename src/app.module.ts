import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { OrganizationModule } from './organization/organization.module';
import { UserModule } from './user/user.module';
import { AuthModule } from './auth/auth.module';
import { WorkflowModule } from './workflow/workflow.module';
import { StageModule } from './stage/stage.module';
import { TaskModule } from './task/task.module';

@Module({
  imports: [
    PrismaModule,
    OrganizationModule,
    UserModule,
    AuthModule,
    WorkflowModule,
    StageModule,
    TaskModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
