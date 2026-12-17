import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CollectionService } from '../../common/services/collection.service';
import { TeamMember } from './team-member.entity';

@Injectable()
export class TeamService extends CollectionService<TeamMember> {
  protected readonly label = 'Team member';

  constructor(@InjectRepository(TeamMember) repo: Repository<TeamMember>) {
    super(repo);
  }
}
