import { Body, Controller, Get, Headers, HttpException, HttpStatus, Param, Patch, Post, Query } from '@nestjs/common';
import { ProfilesService } from './profiles.service';
@Controller('profiles')
export class ProfilesController {
 constructor(private readonly profiles: ProfilesService) {}
 @Post() create(@Body() body: Record<string, unknown>) { return this.profiles.create(body); }
 @Get() search(@Query('governorate') governorate?: string, @Query('subjectType') subjectType?: string) { return this.profiles.search({ governorate, subjectType }); }
 @Get(':id') getOne(@Param('id') id: string) { return this.profiles.getPublic(id); }
 @Patch(':id/review') review(@Param('id') id: string, @Body() body: { decision: 'approved'|'rejected' }, @Headers('x-admin-key') key?: string) {
  if (!process.env.ADMIN_API_KEY || key !== process.env.ADMIN_API_KEY) throw new HttpException('غير مصرح', HttpStatus.UNAUTHORIZED);
  if (!['approved','rejected'].includes(body.decision)) throw new HttpException('قرار المراجعة غير صحيح', HttpStatus.BAD_REQUEST);
  return this.profiles.review(id, body.decision);
 }
}
