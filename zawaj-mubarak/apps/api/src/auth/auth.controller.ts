import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
@Controller('auth')
export class AuthController {
 constructor(private readonly auth:AuthService){}
 @Post('otp/request') request(@Body() body:{phone:string}) { return this.auth.requestOtp(body.phone); }
 @Post('otp/verify') verify(@Body() body:{phone:string;code:string;age:number;accountType:string}) { return this.auth.verifyOtp(body.phone,body.code,body.age,body.accountType); }
}
