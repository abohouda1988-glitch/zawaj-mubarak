import { Body, Controller, Get, Headers, HttpException, HttpStatus, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { ProfilesService } from './profiles.service';
@Controller('profiles')
export class ProfilesController {
 constructor(private readonly profiles: ProfilesService) {}
 private assertAdmin(key?: string) { if (!process.env.ADMIN_API_KEY || key !== process.env.ADMIN_API_KEY) throw new HttpException('غير مصرح', HttpStatus.UNAUTHORIZED); }
 @Post() @UseGuards(AuthGuard) create(@Req() req:any,@Body() body:Record<string,unknown>) { return this.profiles.create(String(req.user.id),body); }
 @Get() search(@Query('governorate') governorate?:string,@Query('subjectType') subjectType?:string) { return this.profiles.search({governorate,subjectType}); }
 @Get('admin/pending') pending(@Headers('x-admin-key') key?:string) { this.assertAdmin(key); return this.profiles.listPending(); }
 @Get('mine') @UseGuards(AuthGuard) mine(@Req() req:any) { return this.profiles.listMine(String(req.user.id)); }
 @Patch('mine/privacy') @UseGuards(AuthGuard) privacy(@Req() req:any,@Body() body:{isPrivate:boolean}) { return this.profiles.setPrivacy(String(req.user.id),body.isPrivate===true); }
 @Post('mine/withdraw') @UseGuards(AuthGuard) withdraw(@Req() req:any) { return this.profiles.withdraw(String(req.user.id)); }
 @Post(':id/bride-consent') @UseGuards(AuthGuard) brideConsent(@Req() req:any,@Param('id') id:string) { return this.profiles.grantBrideConsent(String(req.user.id),id); }
 @Post(':id/bride-consent/revoke') @UseGuards(AuthGuard) revokeBrideConsent(@Req() req:any,@Param('id') id:string) { return this.profiles.revokeBrideConsent(String(req.user.id),id); }
 @Get(':id') getOne(@Param('id') id:string) { return this.profiles.getPublic(id); }
 @Patch(':id/review') review(@Param('id') id:string,@Body() body:{decision:'approved'|'rejected'},@Headers('x-admin-key') key?:string) {
  this.assertAdmin(key); if(!body||!['approved','rejected'].includes(body.decision)) throw new HttpException('قرار المراجعة غير صحيح',HttpStatus.BAD_REQUEST);
  return this.profiles.review(id,body.decision);
 }
}
