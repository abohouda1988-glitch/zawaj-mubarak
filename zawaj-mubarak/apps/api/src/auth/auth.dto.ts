import {IsIn,IsInt,IsString,Max,Min,MinLength,MaxLength} from 'class-validator';
export class RegisterDto{@IsString() phone!:string;@IsString() @MinLength(10) @MaxLength(128) password!:string;@IsInt() @Min(18) @Max(100) age!:number;@IsIn(['groom','bride','guardian']) accountType!:string;}
export class LoginDto{@IsString() phone!:string;@IsString() @MinLength(10) @MaxLength(128) password!:string;}