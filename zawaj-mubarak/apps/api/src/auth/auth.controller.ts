import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { OtpRateLimitGuard } from './otp-rate-limit.guard';
import { AuthService } from './auth.service';
import {RequestOtpDto,VerifyOtpDto} from './auth.dto';
import {RequestOtpDto,VerifyOtpDto} from './auth.dto';
@Controller('auth')
export class AuthController {
 constructor(private readonly auth:AuthService){}
 @Post('otp/request') @UseGuards(OtpRateLimitGuard) request(@Body() body:RequestOtpDto) { return this.auth.requestOtp(body.phone); }
 @Post('otp/verify') verify(@Body() body:VerifyOtpDto) { return this.auth.verifyOtp(body.phone,body.code,body.age,body.accountType); }
}
