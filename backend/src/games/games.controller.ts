import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import type { CreateGameRequest, UpdateGameRequest } from './dto/models';
import { GamesService } from './games.service';

@Controller('games')
export class GamesController {
  constructor(private readonly gamesService: GamesService) {}

  @Get()
  getAll() {
    return this.gamesService.getAll();
  }

  @Get(':id')
  getById(@Param('id') id: string) {
    return this.gamesService.getById(id);
  }

  @Post()
  create(@Body() body: CreateGameRequest) {
    return this.gamesService.create(body);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() body: UpdateGameRequest) {
    return this.gamesService.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.gamesService.remove(id);
  }
}
