import { OmitType, PartialType } from '@nestjs/mapped-types';
import { CreateCategoryDto } from './create-category.dto';

/** The id is the URL slug and cannot change after creation. */
export class UpdateCategoryDto extends PartialType(OmitType(CreateCategoryDto, ['id'] as const)) {}
