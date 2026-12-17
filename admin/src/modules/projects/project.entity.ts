import { Column, Entity, Index } from 'typeorm';
import { OrderedEntity } from '../../common/entities/ordered.entity';

/** A portfolio project. `order` is the position within its category. */
@Entity('projects')
@Index(['categoryId', 'slug'], { unique: true })
export class Project extends OrderedEntity {
  @Column({ name: 'category_id', type: 'varchar', length: 120 })
  categoryId: string;

  @Column({ type: 'varchar', length: 160 })
  slug: string;

  @Column({ type: 'varchar', length: 200 })
  title: string;

  @Column({ type: 'varchar', length: 120, default: '' })
  type: string;

  @Column({ type: 'varchar', length: 200, default: '' })
  client: string;

  @Column({ type: 'varchar', length: 255, default: '' })
  crew: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ name: 'full_description', type: 'text' })
  fullDescription: string;

  @Column({ type: 'simple-json' })
  images: string[];

  @Column({ type: 'boolean', default: false })
  featured: boolean;

  @Column({ type: 'boolean', default: true })
  published: boolean;

  @Column({ type: 'varchar', length: 20, default: '' })
  year: string;

  @Column({ type: 'varchar', length: 160, default: '' })
  location: string;
}
