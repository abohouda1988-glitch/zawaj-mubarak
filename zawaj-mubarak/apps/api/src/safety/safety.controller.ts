import {Controller,Delete,Get,Param,Post,Req,UseGuards,Body} from '@nestjs/common';
import {AuthGuard} from '../auth/auth.guard';
import {BlockUserDto} from './safety.dto';
import {SafetyService} from './safety.service';
@Controller('safety') @UseGuards(AuthGuard)
export class SafetyController{
 constructor(private service:SafetyService){}
 @Post('blocks') block(@Req() req:any,@Body() body:BlockUserDto){return this.service.block(String(req.user.id),body.targetProfileId);}
 @Get('blocks') list(@Req() req:any){return this.service.list(String(req.user.id));}
 @Delete('blocks/:userId') unblock(@Req() req:any,@Param('userId') userId:string){return this.service.unblock(String(req.user.id),userId);}
}
