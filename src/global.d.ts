declare global {
  interface GameState {
    gameId: string;
    lives: number;
    gold: number;
    level: number;
    score: number;
    highScore: number;
    turn: number;
  }

  interface Ad {
    adId: string;
    message: string;
    encrypted: number;
    reward: number;
    expiresIn: number;
    probability: string;
    probabilityValue: number;
    viability: number;
    reputationDirection: number[]
  }

  interface SolveResponse {
    success: boolean;
    lives: number;
    gold: number;
    score: number;
    highScore: number;
    turn: number;
    message: string;
  }

  interface Reputation {
    people: number;
    state: number;
    underworld: number;
  }

  interface ShopItem {
    id: string;
    name: string;
    cost: number;
  }

  interface PurchaseResponse {
    shoppingSuccess: string;
    gold: number;
    lives: number;
    level: number;
    turn: number;
  }
}

export {};