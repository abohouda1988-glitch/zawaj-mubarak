import {IsBoolean,IsIn,IsMongoId,IsString,MaxLength,MinLength} from 'class-validator';
export class CreateIntroductionDto{@IsMongoId() targetProfileId!:string;}
export class RespondIntroductionDto{@IsIn(['accepted','rejected']) decision!: 'accepted'|'rejected';}
export class PhoneConsentDto{@IsBoolean() granted!:boolean;}
export class SendMessageDto{@IsString() @MinLength(1) @MaxLength(2000) body!:string;}
