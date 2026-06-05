import {
    ArrayMaxSize,
    IsArray,
    IsInt,
    IsOptional,
    IsString,
    MaxLength,
    MinLength,
} from 'class-validator';

export class AddRequestNoteDto {
    @IsString()
    @MinLength(1)
    @MaxLength(1000)
    note!: string;

    @IsOptional()
    @IsArray()
    @ArrayMaxSize(20)
    @IsInt({ each: true })
    mentionedUserIds?: number[];
}
