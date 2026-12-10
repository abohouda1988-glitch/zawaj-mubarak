import {BadRequestException,Body,Controller,Get,Param,Patch,Post,Req,UseGuards} from '@nestjs/common';
import {AuthGuard} from '../auth/auth.guard';
import {AdminGuard} from '../auth/admin.guard';
import {PaymentsService} from './payments.service';
@Controller('payments')
export class PaymentsController{
 constructor(private service:PaymentsService){}
 @Get('instructions') instructions(){return this.service.transferInstructions();}
 @Post('introductions/:id/manual-transfer') @UseGuards(AuthGuard) submit(@Req() req:any,@Param('id') id:string,@Body() body:any){return this.service.submitManualTransfer(String(req.user.id),id,body);}
 @Get('admin/pending') @UseGuards(AuthGuard,AdminGuard) pending(){return this.service.listPending();}
 @Patch('admin/:id/review') @UseGuards(AuthGuard,AdminGuard) review(@Req() req:any,@Param('id') id:string,@Body() body:any){if(!['approved','rejected'].includes(body?.decision))throw new BadRequestException('قرار المراجعة غير صحيح');return this.service.review(id,String(req.user.id),body.decision,body.reviewNote);}
}