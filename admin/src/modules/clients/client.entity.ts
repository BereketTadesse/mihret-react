import { Column, Entity } from 'typeorm';
import { OrderedEntity } from '../../common/entities/ordered.entity';

@Entity('clients')
export class Client extends OrderedEntity {
  @Column({ type: 'varchar', length: 160 })
  name: string;

  @Column({ type: 'varchar', length: 500, default: '' })
  logo: string;
}
