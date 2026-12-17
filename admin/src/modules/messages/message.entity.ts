import { Column, Entity } from 'typeorm';
import { OrderedEntity } from '../../common/entities/ordered.entity';

/** A contact-form submission from the public site. */
@Entity('messages')
export class Message extends OrderedEntity {
  @Column({ type: 'varchar', length: 120 })
  name: string;

  @Column({ type: 'varchar', length: 190 })
  email: string;

  @Column({ type: 'text' })
  message: string;

  /** ISO timestamp, set by the server. */
  @Column({ name: 'created_at', type: 'varchar', length: 40 })
  createdAt: string;

  @Column({ type: 'boolean', default: false })
  read: boolean;
}
