import { IsInt, IsNotEmpty, Min } from 'class-validator';
import { CreateTeamDto } from './CreateTeam.dto';

export class UpdateTeamDto extends CreateTeamDto {
    @IsInt()
    @Min(1)
    @IsNotEmpty()
    id!: number;
}
