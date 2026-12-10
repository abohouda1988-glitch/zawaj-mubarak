import {IsBoolean,IsIn,IsInt,IsOptional,IsString,Max,MaxLength,Min,MinLength} from 'class-validator';
import {Type} from 'class-transformer';
export class CreateProfileDto{
 @IsIn(['groom','bride']) subjectType!:string;
 @IsString() @MinLength(2) @MaxLength(60) displayName!:string;
 @Type(()=>Number) @IsInt() @Min(18) @Max(100) age!:number;
 @IsString() @MaxLength(40) governorate!:string;
 @IsString() @MaxLength(40) maritalStatus!:string;
 @IsString() @MaxLength(80) education!:string;
 @IsString() @MaxLength(1000) about!:string;
 @IsOptional() @IsBoolean() subjectConsent?:boolean;
 @IsOptional() @IsBoolean() isPrivate?:boolean;
}
export class ReviewProfileDto{@IsIn(['approved','rejected']) decision!: 'approved'|'rejected';}
export class ProfilePrivacyDto{@IsBoolean() isPrivate!:boolean;}
