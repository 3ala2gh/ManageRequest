import {
    ArrayNotEmpty,
    IsArray,
    IsBoolean,
    IsEnum,
    IsInt,
    IsNotEmpty,
    IsOptional,
    IsString,
    MaxLength,
    Min,
    ValidateIf,
} from 'class-validator';
import { Transform, } from 'class-transformer';
import { Priority, Type } from '../../generated/prisma/enums';

const trimString = (value: unknown) => {
    return typeof value === 'string' ? value.trim() : value;
};

const upperTrimString = (value: unknown) => {
    return typeof value === 'string' ? value.trim().toUpperCase() : value;
};

export const toNumberArray = (value: unknown): number[] => {
    if (value === undefined || value === null || value === '') return [];
    const arr = Array.isArray(value) ? value : [value];
    return arr.map((v) => Number(v));
};

const toBoolean = (value: unknown) => {
    if (value === undefined || value === null || value === '') return undefined;
    if (typeof value === 'boolean') return value;
    if (typeof value === 'string') {
        const v = value.trim().toLowerCase();
        if (v === 'true') return true;
        if (v === 'false') return false;
    }
    return value;
};
export class CreateRequestDto {
    @Transform(({ value }) => upperTrimString(value))
    @IsEnum(Type)
    requestType!: Type;

    @Transform(({ value }) => trimString(value))
    @IsString()
    @IsNotEmpty()
    @MaxLength(40, {
        message: 'Request title must be at most 40 characters long',
    })
    requestTitle!: string;

    @ValidateIf((o) => o.hasOther !== true)
    @Transform(({ value }) => toNumberArray(value))
    @IsArray()
    @IsInt({ each: true })
    @Min(1, { each: true })
    pages!: number[];

    @IsOptional()
    @Transform(({ value }) => toBoolean(value))
    @IsBoolean()
    hasOther?: boolean;

    @Transform(({ value }) => upperTrimString(value))
    @IsEnum(Priority)
    priority!: Priority;

    @IsOptional()
    @MaxLength(20000, {
        message: 'Description must be at most 20000 characters long',
    })
    @Transform(({ value }) => trimString(value))
    @IsString()
    moreInformation?: string | null;
}
