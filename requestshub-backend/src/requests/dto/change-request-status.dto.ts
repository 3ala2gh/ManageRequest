import { IsInt, Min, IsOptional, IsString, MaxLength } from 'class-validator';

export class ChangeRequestStatusDto {
    @IsInt()
    @Min(1)
    statusId!: number;
}

export class ChangeRequestStatusPayloadDto extends ChangeRequestStatusDto {
    @IsInt()
    @Min(1)
    requestId!: number;
}
