import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CollectionService } from '../../common/services/collection.service';
import { Client } from './client.entity';

@Injectable()
export class ClientsService extends CollectionService<Client> {
  protected readonly label = 'Client';

  constructor(@InjectRepository(Client) repo: Repository<Client>) {
    super(repo);
  }
}
