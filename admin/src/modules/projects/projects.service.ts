import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Not, Repository } from 'typeorm';
import { CollectionService } from '../../common/services/collection.service';
import { Category } from '../categories/category.entity';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { Project } from './project.entity';

@Injectable()
export class ProjectsService extends CollectionService<Project> {
  protected readonly label = 'Project';

  constructor(
    @InjectRepository(Project) repo: Repository<Project>,
    @InjectRepository(Category) private readonly categories: Repository<Category>,
  ) {
    super(repo);
  }

  /** Visitors only see published projects; admins see all. */
  list(isAdmin: boolean) {
    return this.findAll(isAdmin ? undefined : { published: true });
  }

  async get(id: string, isAdmin: boolean) {
    const project = await this.findOne(id);
    if (!isAdmin && !project.published) throw new NotFoundException(`Project "${id}" was not found`);
    return project;
  }

  async createProject(dto: CreateProjectDto) {
    await this.assertCategory(dto.categoryId);
    await this.assertUniqueSlug(dto.categoryId, dto.slug);
    if (dto.id && (await this.repo.existsBy({ id: dto.id }))) {
      throw new ConflictException(`A project with the id "${dto.id}" already exists`);
    }
    return this.create(dto, { categoryId: dto.categoryId });
  }

  async updateProject(id: string, dto: UpdateProjectDto) {
    const current = await this.findOne(id);
    const categoryId = dto.categoryId ?? current.categoryId;
    const slug = dto.slug ?? current.slug;
    if (dto.categoryId && dto.categoryId !== current.categoryId) await this.assertCategory(dto.categoryId);
    if (categoryId !== current.categoryId || slug !== current.slug) {
      await this.assertUniqueSlug(categoryId, slug, id);
    }
    return this.update(id, dto);
  }

  /** The admin reorders one category at a time. */
  override async reorder(ids: string[]) {
    const items = await this.repo.findBy({ id: In(ids) });
    if (new Set(items.map((p) => p.categoryId)).size > 1) {
      throw new BadRequestException('Projects can only be reordered within one category');
    }
    return super.reorder(ids);
  }

  private async assertCategory(categoryId: string) {
    if (!(await this.categories.existsBy({ id: categoryId }))) {
      throw new BadRequestException(`Category "${categoryId}" does not exist`);
    }
  }

  private async assertUniqueSlug(categoryId: string, slug: string, exceptId?: string) {
    const clash = await this.repo.existsBy({ categoryId, slug, ...(exceptId ? { id: Not(exceptId) } : {}) });
    if (clash) throw new ConflictException(`Another project in this category already uses the slug "${slug}"`);
  }
}
