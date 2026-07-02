import { applyDecorators } from '@nestjs/common';
import { ApiOperation, ApiQuery } from '@nestjs/swagger';

export function ApiPaginationQuery() {
  return applyDecorators(
    ApiQuery({
      name: 'current',
      required: false,
      type: Number,
      example: 1,
      description: 'Current page number',
    }),
    ApiQuery({
      name: 'pageSize',
      required: false,
      type: Number,
      example: 10,
      description: 'Number of items per page',
    }),
  );
}

export function ApiPublicOperation(summary: string) {
  return applyDecorators(ApiOperation({ summary, security: [] }));
}
