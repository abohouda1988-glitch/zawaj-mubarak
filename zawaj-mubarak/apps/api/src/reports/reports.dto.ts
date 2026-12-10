import {IsIn,IsMongoId,IsOptional,IsString,MaxLength} from 'class-validator';
export class CreateReportDto{
 @IsMongoId() targetProfileId!:string;
 @IsIn(['fake','harassment','underage','privacy','other']) reason!:string;
 @IsOptional() @IsString() @MaxLength(1000) details?:string;
}
export class ReviewReportDto{
 @IsIn(['resolved','dismissed']) decision!: 'resolved'|'dismissed';
 @IsOptional() @IsString() @MaxLength(1000) note?:string;
}
