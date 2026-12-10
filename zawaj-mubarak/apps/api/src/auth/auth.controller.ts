import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { OtpRateLimitGuard } from './otp-rate-limit.guard';
import { AuthService } from './auth.service';
@Controller('auth')
export class AuthController {
 constructor(private readonly auth:AuthService){}
 @Post('otp/request') @UseGuards(OtpRateLimitGuard) request(@Body() body:{phone:string}) { return this.auth.requestOtp(body.phone); }
 @Post('otp/verify') verify(@Body() body:{phone:string;code:string;age:number;accountType:string}) { return this.auth.verifyOtp(body.phone,body.code,body.age,body.accountType); }
}
