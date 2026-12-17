import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CollectionService } from '../../common/services/collection.service';
import { Service } from './service.entity';

@Injectable()
export class ServicesService extends CollectionService<Service> {
  protected readonly label = 'Service';

  constructor(@InjectRepository(Service) repo: Repository<Service>) {
    super(repo);
  }
}
