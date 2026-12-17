import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CollectionService } from '../../common/services/collection.service';
import { slugify } from '../../common/utils/slug';
import { Project } from '../projects/project.entity';
import { Category } from './category.entity';
import { CreateCategoryDto } from './dto/create-category.dto';

@Injectable()
export class CategoriesService extends CollectionService<Category> {
  protected readonly label = 'Category';

  constructor(
    @InjectRepository(Category) repo: Repository<Category>,
    @InjectRepository(Project) private readonly projects: Repository<Project>,
  ) {
    super(repo);
  }

  async createCategory(dto: CreateCategoryDto) {
    const id = dto.id ?? slugify(dto.label);
    if (!id) throw new BadRequestException('Could not build an id from the label. Please provide one.');
    if (await this.repo.existsBy({ id })) {
      throw new ConflictException(`A category with the id "${id}" already exists`);
    }
    return this.create({ ...dto, id });
  }

  override async remove(id: string) {
    const count = await this.projects.countBy({ categoryId: id });
    if (count > 0) {
      throw new ConflictException(
        `This category still has ${count} project${count === 1 ? '' : 's'}. Move or delete them first.`,
      );
    }
    return super.remove(id);
  }
}
