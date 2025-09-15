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

  interface Message {
    adId: string;
    message: string;
    reward: string;
    expiresIn: number;
  }

  interface MessagesResponse {
    messages: Message[];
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

  interface ShopResponse {
    items: ShopItem[];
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