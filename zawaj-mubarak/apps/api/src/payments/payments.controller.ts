import {Body,Controller,Param,Post,Query,Req,UseGuards} from '@nestjs/common';
import {AuthGuard} from '../auth/auth.guard';
import {PaymentsService} from './payments.service';
@Controller('payments')
export class PaymentsController{
 constructor(private service:PaymentsService){}
 @Post('introductions/:id/checkout') @UseGuards(AuthGuard) checkout(@Req() req:any,@Param('id') id:string){return this.service.checkout(String(req.user.id),id);}
 @Post('paymob/callback') callback(@Body() body:any,@Query('hmac') hmac:string){return this.service.handlePaymobCallback(body,hmac);}
}
