import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsEnum,
  IsIn,
  IsOptional,
  IsUUID,
} from 'class-validator';

import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import { ShipmentStatus } from '../../../../generated/prisma/client';

export const SHIPMENT_DIRECTIONS = ['RECEBIDOS', 'ENVIADOS'] as const;
export type ShipmentDirection = (typeof SHIPMENT_DIRECTIONS)[number];

export class ShipmentQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    enum: ShipmentStatus,
    description: 'Filtrar pelo status.',
  })
  @IsOptional()
  @IsEnum(ShipmentStatus, { message: 'Status inválido.' })
  status?: ShipmentStatus;

  @ApiPropertyOptional({
    enum: SHIPMENT_DIRECTIONS,
    description:
      'Conferente: recebidos ou enviados pela sua unidade. Demais perfis: registrados por outros usuários (recebidos) ou pelo próprio usuário (enviados).',
  })
  @IsOptional()
  @IsIn(SHIPMENT_DIRECTIONS, { message: 'Direção inválida.' })
  direction?: ShipmentDirection;

  @ApiPropertyOptional({
    enum: ['true'],
    description: 'Somente envios com recebimento ainda não confirmado.',
  })
  @IsOptional()
  @IsIn(['true'], { message: 'Filtro de pendentes inválido.' })
  awaitingReceipt?: 'true';

  @ApiPropertyOptional({ description: 'Filtrar pela unidade de destino.' })
  @IsOptional()
  @IsUUID('all', { message: 'Unidade de destino inválida.' })
  destinationUnitId?: string;

  @ApiPropertyOptional({
    description: 'Data inicial do período (criado a partir de).',
  })
  @IsOptional()
  @IsDateString({}, { message: 'Data inicial inválida.' })
  from?: string;

  @ApiPropertyOptional({ description: 'Data final do período (criado até).' })
  @IsOptional()
  @IsDateString({}, { message: 'Data final inválida.' })
  to?: string;
}
