import { NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { FindOptionsWhere, In, Repository } from 'typeorm';
import { OrderedEntity } from '../entities/ordered.entity';

/**
 * CRUD + ordering shared by every collection module (projects, team, ...).
 * Each module's service extends this and adds its own rules.
 */
export abstract class CollectionService<T extends OrderedEntity> {
  protected abstract readonly label: string;

  protected constructor(protected readonly repo: Repository<T>) {}

  findAll(where?: FindOptionsWhere<T>): Promise<T[]> {
    return this.repo.find({ where, order: { order: 'ASC' } as never });
  }

  async findOne(id: string): Promise<T> {
    const item = await this.repo.findOneBy({ id } as FindOptionsWhere<T>);
    if (!item) throw new NotFoundException(`${this.label} "${id}" was not found`);
    return item;
  }

  /** New records go to the end of their list (optionally scoped, e.g. per category). */
  async create(data: Partial<T>, scope?: FindOptionsWhere<T>): Promise<T> {
    // find + take:1, because findOne refuses an empty `where` (unscoped collections).
    const [last] = await this.repo.find({ where: scope, order: { order: 'DESC' } as never, take: 1 });
    const entity = this.repo.create({
      ...data,
      id: data.id ?? randomUUID(),
      order: last ? last.order + 1 : 0,
    } as T);
    return this.repo.save(entity);
  }

  async update(id: string, patch: Partial<T>): Promise<T> {
    const item = await this.findOne(id);
    const { id: _ignored, ...rest } = patch as Partial<T> & { id?: string };
    Object.assign(item, rest);
    return this.repo.save(item);
  }

  async remove(id: string): Promise<void> {
    const item = await this.findOne(id);
    await this.repo.remove(item);
  }

  /** Sets order = index for the given ids, in one transaction. */
  async reorder(ids: string[]): Promise<void> {
    const found = await this.repo.countBy({ id: In(ids) } as FindOptionsWhere<T>);
    if (found !== new Set(ids).size) throw new NotFoundException(`Some ${this.label} ids do not exist`);
    await this.repo.manager.transaction(async (em) => {
      for (const [index, id] of ids.entries()) {
        await em.update(this.repo.target, { id }, { order: index } as never);
      }
    });
  }
}
