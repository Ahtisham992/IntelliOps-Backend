import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { PrismaService } from './../src/prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { Role } from '@prisma/client';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let adminToken: string;
  let memberToken: string;
  let orgId: string;
  let adminId: string;
  let memberId: string;
  let workflowId: string;
  let stageId: string;
  let taskId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    await app.init();

    prisma = app.get(PrismaService);

    // Clean DB
    await prisma.activityEvent.deleteMany();
    await prisma.task.deleteMany();
    await prisma.stage.deleteMany();
    await prisma.workflow.deleteMany();
    await prisma.user.deleteMany();
    await prisma.organization.deleteMany();

    // Create Base Data manually to bootstrap since register endpoint is disabled
    const org = await prisma.organization.create({
      data: { name: 'Test Org' },
    });
    orgId = org.id;

    const hashedPassword = await bcrypt.hash('password123', 10);
    const admin = await prisma.user.create({
      data: {
        username: 'admin',
        email: 'admin@test.com',
        password: hashedPassword,
        role: Role.ADMIN,
        orgId,
      },
    });
    adminId = admin.id;

    const member = await prisma.user.create({
      data: {
        username: 'member',
        email: 'member@test.com',
        password: hashedPassword,
        role: Role.MEMBER,
        orgId,
      },
    });
    memberId = member.id;
  });

  afterAll(async () => {
    await prisma.$disconnect();
    await app.close();
  });

  describe('Authentication', () => {
    it('/auth/login (POST) - Admin', async () => {
      const res = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: 'admin@test.com', password: 'password123' })
        .expect(201);
      
      expect(res.body.access_token).toBeDefined();
      adminToken = res.body.access_token;
    });

    it('/auth/login (POST) - Member', async () => {
      const res = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: 'member@test.com', password: 'password123' })
        .expect(201);
      
      expect(res.body.access_token).toBeDefined();
      memberToken = res.body.access_token;
    });
  });

  describe('Workflows & Stages', () => {
    it('/workflows (POST) - Create Workflow as Admin', async () => {
      const res = await request(app.getHttpServer())
        .post('/workflows')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'E2E Workflow' })
        .expect(201);
      
      expect(res.body.id).toBeDefined();
      workflowId = res.body.id;
    });

    it('/workflows/:workflowId/stages (POST) - Create Stage', async () => {
      const res = await request(app.getHttpServer())
        .post(`/workflows/${workflowId}/stages`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'To Do', description: 'Pending tasks' })
        .expect(201);
      
      expect(res.body.id).toBeDefined();
      stageId = res.body.id;
    });
  });

  describe('Tasks', () => {
    it('/workflows/:workflowId/tasks (POST) - Create Task', async () => {
      const res = await request(app.getHttpServer())
        .post(`/workflows/${workflowId}/tasks`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'First Task',
          description: 'E2E Testing Task',
          stageId: stageId,
          assignedUserId: memberId,
        })
        .expect(201);
      
      expect(res.body.id).toBeDefined();
      taskId = res.body.id;
    });

    it('/tasks/me (GET) - Member views assigned tasks', async () => {
      const res = await request(app.getHttpServer())
        .get('/tasks/me')
        .set('Authorization', `Bearer ${memberToken}`)
        .expect(200);
      
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBe(1);
      expect(res.body[0].id).toBe(taskId);
    });

    it('/tasks/:taskId/complete (PATCH) - Member completes task', async () => {
      const res = await request(app.getHttpServer())
        .patch(`/tasks/${taskId}/complete`)
        .set('Authorization', `Bearer ${memberToken}`)
        .send({ completedAt: new Date().toISOString() })
        .expect(200);
      
      expect(res.body.completedAt).not.toBeNull();
    });
  });
});
