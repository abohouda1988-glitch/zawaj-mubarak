import {BadRequestException,Body,Controller,Get,Param,Patch,Post,Req,UseGuards} from '@nestjs/common';
import {AuthGuard} from '../auth/auth.guard';
import {IntroductionsService} from './introductions.service';
@Controller('introductions') @UseGuards(AuthGuard)
export class IntroductionsController{
 constructor(private service:IntroductionsService){}
 @Post() create(@Req() req:any,@Body() body:{targetProfileId:string}){return this.service.create(String(req.user.id),body.targetProfileId);}
 @Get() list(@Req() req:any){return this.service.list(String(req.user.id));}
 @Patch(':id/respond') respond(@Req() req:any,@Param('id') id:string,@Body() body:{decision:'accepted'|'rejected'}){if(!['accepted','rejected'].includes(body.decision))throw new BadRequestException('قرار الرد غير صحيح');return this.service.respond(String(req.user.id),id,body.decision);}
 @Post(':id/payment') payment(@Req() req:any,@Param('id') id:string){return this.service.requestPayment(String(req.user.id),id);}
 @Post(':id/phone-consent') phoneConsent(@Req() req:any,@Param('id') id:string,@Body() body:{granted:boolean}){return this.service.setPhoneConsent(String(req.user.id),id,body.granted===true);}
 @Get(':id/phones') phones(@Req() req:any,@Param('id') id:string){return this.service.sharedPhones(String(req.user.id),id);}
 @Get(':id/messages') messages(@Req() req:any,@Param('id') id:string){return this.service.getMessages(String(req.user.id),id);}
 @Post(':id/messages') send(@Req() req:any,@Param('id') id:string,@Body() body:{body:string}){return this.service.sendMessage(String(req.user.id),id,body.body);}
}
