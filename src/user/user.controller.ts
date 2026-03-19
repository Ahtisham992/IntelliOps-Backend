import {
  Controller,
  Post,
  Body,
  Get,
  UseGuards,
  Request,
  Query,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  //   @Post('register')
  //   register(@Body() dto: CreateUserDto) {
  //     return this.userService.create(dto);
  //   }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  create(@Body() dto: CreateUserDto) {
    return this.userService.create(dto);
  }
  @Get()
  @UseGuards(JwtAuthGuard)
  findAll(@Request() req, @Query() paginationDto: PaginationDto) {
    return this.userService.findByOrg(req.user.orgId, paginationDto);
  }
}
