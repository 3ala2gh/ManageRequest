import { ArrayNotEmpty, IsArray, IsInt, IsNumber } from 'class-validator';

export class UpdateUserTeamDto {
    @IsNumber()
    userId!: number;

      
       @IsArray()
       @ArrayNotEmpty()
       @IsInt({each:true})
       teamIds!: number[];
}
