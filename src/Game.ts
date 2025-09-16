import api from './api';

export class Game {
  private gameId: string = '';
  public turn: number = 0;
  public lives: number = 0;
  public gold: number = 0;
  public score: number = 0;
  public level: number = 0;
  public highScore: number = 0;

  async start(): Promise<void> {
    const gameState = await api.startGame();
    this.gameId = gameState.gameId;
    this.updateState(gameState);
  }

  async nextMove(): Promise<void> {
    const ads = await api.getAds(this.gameId);

    if (ads.length > 0) {
      const result = await api.solveAd(this.gameId, ads[0].adId);
      this.updateState(result);
    } else {
      await api.investigateReputation(this.gameId);
    }
  }

  private updateState(state: Partial<GameState | SolveResponse | PurchaseResponse>): void {
    if ('turn' in state && state.turn !== undefined) this.turn = state.turn;
    if ('lives' in state && state.lives !== undefined) this.lives = state.lives;
    if ('gold' in state && state.gold !== undefined) this.gold = state.gold;
    if ('score' in state && state.score !== undefined) this.score = state.score;
    if ('level' in state && state.level !== undefined) this.level = state.level;
    if ('highScore' in state && state.highScore !== undefined) this.highScore = state.highScore;
  }

  public getStatus(): string {
    return `Turn: ${this.turn}, Lives: ${this.lives}, Gold: ${this.gold}, Score: ${this.score}`;
  }

  public isGameOver(): boolean {
    return this.lives <= 0;
  }
}