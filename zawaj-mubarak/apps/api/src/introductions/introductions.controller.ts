import {BadRequestException,Body,Controller,Get,Param,Patch,Post,Req,UseGuards} from '@nestjs/common';
import {AuthGuard} from '../auth/auth.guard';
import {IntroductionsService} from './introductions.service';
import {CreateIntroductionDto,RespondIntroductionDto,PhoneConsentDto,SendMessageDto} from './introductions.dto';
import {CreateIntroductionDto,RespondIntroductionDto,PhoneConsentDto,SendMessageDto} from './introductions.dto';
@Controller('introductions') @UseGuards(AuthGuard)
export class IntroductionsController{
 constructor(private service:IntroductionsService){}
 @Post() create(@Req() req:any,@Body() body:CreateIntroductionDto){return this.service.create(String(req.user.id),body.targetProfileId);}
 @Get() list(@Req() req:any):Promise<any[]>{return this.service.list(String(req.user.id));}
 @Patch(':id/respond') respond(@Req() req:any,@Param('id') id:string,@Body() body:RespondIntroductionDto){if(!['accepted','rejected'].includes(body.decision))throw new BadRequestException('قرار الرد غير صحيح');return this.service.respond(String(req.user.id),id,body.decision);}
 @Post(':id/phone-consent') phoneConsent(@Req() req:any,@Param('id') id:string,@Body() body:PhoneConsentDto){return this.service.setPhoneConsent(String(req.user.id),id,body.granted===true);}
 @Get(':id/phones') phones(@Req() req:any,@Param('id') id:string){return this.service.sharedPhones(String(req.user.id),id);}
 @Get(':id/messages') messages(@Req() req:any,@Param('id') id:string){return this.service.getMessages(String(req.user.id),id);}
 @Post(':id/messages') send(@Req() req:any,@Param('id') id:string,@Body() body:SendMessageDto){return this.service.sendMessage(String(req.user.id),id,body.body);}
}
