import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class BookDto {
  @Expose()
  @ApiProperty({ example: 'GEN' })
  canonicalCode!: string;

  @Expose()
  @ApiProperty({ example: 'book.genesis' })
  nameKey!: string;

  @Expose()
  @ApiProperty({ enum: ['old', 'new'], example: 'old' })
  testament!: 'old' | 'new' | 'other';

  @Expose()
  @ApiProperty({ example: 1 })
  sortOrder!: number;

  @Expose()
  @ApiProperty({ example: 50 })
  chapterCount!: number;
}
