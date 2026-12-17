import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { DashboardStatsDto } from './dto/dashboard-stats.dto';

/** Admin nav: "Dashboard". One call for all the overview numbers. */
@ApiTags('Dashboard')
@ApiBearerAuth()
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly service: DashboardService) {}

  @ApiOperation({ summary: 'Admin: counts and the 5 latest messages for the dashboard' })
  @Get('stats')
  stats(): Promise<DashboardStatsDto> {
    return this.service.stats();
  }
}
