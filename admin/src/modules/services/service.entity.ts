import { Column, Entity } from 'typeorm';
import { OrderedEntity } from '../../common/entities/ordered.entity';

@Entity('services')
export class Service extends OrderedEntity {
  @Column({ type: 'varchar', length: 60 })
  icon: string;

  @Column({ type: 'varchar', length: 160 })
  title: string;

  @Column({ type: 'text' })
  body: string;

  @Column({ type: 'varchar', length: 500, default: '' })
  img: string;
}
