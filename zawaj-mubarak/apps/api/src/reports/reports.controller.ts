import {BadRequestException,Body,Controller,Get,Param,Patch,Post,Req,UseGuards} from '@nestjs/common';
import {AuthGuard} from '../auth/auth.guard';
import {AdminGuard} from '../auth/admin.guard';
import {ReportsService} from './reports.service';
import {CreateReportDto,ReviewReportDto} from './reports.dto';
import {CreateReportDto,ReviewReportDto} from './reports.dto';
@Controller('reports')
export class ReportsController{
 constructor(private service:ReportsService){}
 @Post() @UseGuards(AuthGuard) create(@Req() req:any,@Body() body:CreateReportDto){return this.service.create(String(req.user.id),body);}
 @Get('admin/open') @UseGuards(AuthGuard,AdminGuard) list(){return this.service.listOpen();}
 @Patch(':id/review') @UseGuards(AuthGuard,AdminGuard) review(@Req() req:any,@Param('id') id:string,@Body() body:ReviewReportDto){if(!['resolved','dismissed'].includes(body.decision))throw new BadRequestException('قرار المراجعة غير صحيح');return this.service.review(String(req.user.id),id,body.decision,body.note);}
}
