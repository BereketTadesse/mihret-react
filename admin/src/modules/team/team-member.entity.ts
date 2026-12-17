import { Column, Entity } from 'typeorm';
import { OrderedEntity } from '../../common/entities/ordered.entity';

@Entity('team_members')
export class TeamMember extends OrderedEntity {
  @Column({ type: 'varchar', length: 120 })
  name: string;

  @Column({ type: 'varchar', length: 120 })
  role: string;

  @Column({ type: 'varchar', length: 255, default: '' })
  focus: string;

  @Column({ type: 'varchar', length: 120, default: '' })
  experience: string;

  @Column({ type: 'text' })
  highlights: string;

  @Column({ type: 'varchar', length: 500, default: '' })
  photo: string;

  @Column({ type: 'varchar', length: 120, default: '' })
  accent: string;
}
