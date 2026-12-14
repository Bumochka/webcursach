import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GamesService } from '../../shared/services/games.service';

@Component({
  selector: 'app-home',
  imports: [RouterLink, CurrencyPipe],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
  public gamesService = inject(GamesService);

  public hits = computed(() =>
    this.gamesService.games().filter((game) => game.isHit).slice(0, 4),
  );

  ngOnInit(): void {
    this.gamesService.loadGames();
  }

  public scrollToHits(): void {
    document.getElementById('hits')?.scrollIntoView({ behavior: 'smooth' });
  }
}
