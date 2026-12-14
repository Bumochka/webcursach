import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GameGenre } from '../../shared/interfaces/interfaces';
import { GamesService } from '../../shared/services/games.service';

@Component({
  selector: 'app-catalog',
  imports: [RouterLink, CurrencyPipe],
  templateUrl: './catalog.html',
  styleUrl: './catalog.css',
})
export class Catalog implements OnInit {
  public gamesService = inject(GamesService);

  public selectedGenre = signal<'all' | GameGenre>('all');

  public filteredGames = computed(() => {
    const genre = this.selectedGenre();
    const allGames = this.gamesService.games();
    if (genre === 'all') {
      return allGames;
    }
    return allGames.filter((game) => game.genre === genre);
  });

  ngOnInit(): void {
    this.gamesService.loadGames();
  }

  public setGenre(genre: 'all' | GameGenre): void {
    this.selectedGenre.set(genre);
  }
}
