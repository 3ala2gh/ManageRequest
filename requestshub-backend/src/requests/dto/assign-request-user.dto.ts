import { IsInt, Min } from 'class-validator';

export class AssignRequestUserDto {
    @IsInt()
    @Min(1)
    assigneeUserId!: number;
}
