import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthUser, CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { Role } from '../../common/constants/roles';
import { Roles } from '../../common/decorators/roles.decorator';
import { ReorderDto } from '../../common/dto/reorder.dto';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { ProjectsService } from './projects.service';

@ApiTags('Projects')
@ApiBearerAuth()
@Controller('projects')
export class ProjectsController {
  constructor(private readonly service: ProjectsService) {}

  @ApiOperation({ summary: 'Public: list projects. Visitors get published ones only; admins with a token also get drafts' })
  @Public()
  @Get()
  findAll(@CurrentUser() user?: AuthUser) {
    return this.service.list(!!user);
  }

  @ApiOperation({ summary: 'Public: get one project (drafts need an admin token)' })
  @Public()
  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user?: AuthUser) {
    return this.service.get(id, !!user);
  }

  @ApiOperation({ summary: 'Admin: add a project. Slug must be unique within its category' })
  @Post()
  create(@Body() dto: CreateProjectDto) {
    return this.service.createProject(dto);
  }

  @ApiOperation({ summary: 'Admin: reorder the projects of ONE category' })
  @Put('order')
  @HttpCode(204)
  reorder(@Body() dto: ReorderDto) {
    return this.service.reorder(dto.ids);
  }

  @ApiOperation({ summary: 'Admin: edit a project (send only the fields that change)' })
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateProjectDto) {
    return this.service.updateProject(id, dto);
  }

  @ApiOperation({ summary: 'Super admin: delete a project' })
  @Roles(Role.SuperAdmin)
  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
