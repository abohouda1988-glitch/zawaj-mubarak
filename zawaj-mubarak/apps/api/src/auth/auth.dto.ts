import {IsIn,IsInt,IsPhoneNumber,IsString,Matches,Max,Min} from 'class-validator';
export class RequestOtpDto{
 @IsString() @IsPhoneNumber(undefined) phone!:string;
}
export class VerifyOtpDto{
 @IsString() @IsPhoneNumber(undefined) phone!:string;
 @IsString() @Matches(/^\\d{6}$/) code!:string;
 @IsInt() @Min(18) @Max(100) age!:number;
 @IsIn(['groom','bride','guardian']) accountType!:string;
}
