import { Column, Entity } from 'typeorm';
import { OrderedEntity } from '../../common/entities/ordered.entity';

/** A portfolio category. Its id is the URL slug (e.g. "documentary"). */
@Entity('categories')
export class Category extends OrderedEntity {
  @Column({ type: 'varchar', length: 120 })
  label: string;

  @Column({ type: 'varchar', length: 60 })
  icon: string;

  @Column({ type: 'varchar', length: 120 })
  accent: string;

  @Column({ type: 'varchar', length: 255, default: '' })
  tagline: string;

  @Column({ name: 'service_image', type: 'varchar', length: 500, default: '' })
  serviceImage: string;

  @Column({ name: 'service_description', type: 'text' })
  serviceDescription: string;
}
