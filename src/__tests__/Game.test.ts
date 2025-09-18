import { Game } from '../Game';
import api from '../api';

// Mock the API module
jest.mock('../api', () => ({
  investigateReputation: jest.fn(),
  getShop: jest.fn(),
  buyItem: jest.fn(),
  getAds: jest.fn(),
  solveAd: jest.fn(),
}));

// Mock console.log to avoid cluttering test output
jest.spyOn(console, 'log').mockImplementation(() => {});

describe('Game', () => {
  let game: Game;
  const mockApi = api as jest.Mocked<typeof api>;

  beforeEach(() => {
    game = new Game();
    game.gameId = 'test-game-id';
    jest.clearAllMocks();
  });

  test('getStatusString returns formatted status', () => {
    game.turn = 5;
    game.lives = 3;
    game.gold = 100;
    game.score = 250;
    
    expect(game.getStatusString()).toBe('Turn: 5, Lives: 3, Gold: 100, Score: 250');
  });

  test('getReputationString returns formatted reputation', () => {
    game.reputation = { people: 2.5, state: -1, underworld: 0.5 };
    
    expect(game.getReputationString()).toBe('People: 2.5, State: -1, Underworld: 0.5');
  });

  test('isGameOver returns true when lives are zero', () => {
    game.lives = 0;
    expect(game.isGameOver()).toBe(true);
    
    game.lives = 1;
    expect(game.isGameOver()).toBe(false);
  });

  describe('nextMove', () => {
    test('buys item when player has enough gold', async () => {
      // Setup
      game.gold = 100;
      game.lives = 2; // Low lives to trigger HP potion priority
      
      const mockReputation = { people: 1, state: 0, underworld: 0 };
      const mockShopItems = [
        { id: 'hpot', name: 'Health Potion', cost: 50 }, // HP potion within budget
        { id: 'armor', name: 'Armor', cost: 200 }
      ];
      const mockPurchaseResult = { 
        shoppingSuccess: 'success', 
        gold: 50, 
        lives: 3, // Lives increased after buying HP potion
        level: 1, 
        turn: 2 
      };

      mockApi.investigateReputation.mockResolvedValue(mockReputation);
      mockApi.getShop.mockResolvedValue(mockShopItems);
      mockApi.getAds.mockResolvedValue([]); // Empty ads array since we're buying items
      mockApi.buyItem.mockResolvedValue(mockPurchaseResult);

      // Execute
      await game.nextMove();

      // Verify
      expect(mockApi.buyItem).toHaveBeenCalledWith('test-game-id', 'hpot');
      expect(game.gold).toBe(50);
      expect(game.lives).toBe(3);
      expect(game.turn).toBe(2);
    });

    test('solves ad when no affordable items available', async () => {
      // Setup
      game.gold = 10;
      game.lives = 5;
      
      const mockReputation = { people: 1, state: 0, underworld: 0 };
      const mockShopItems = [{ id: 'sword', name: 'Sword', cost: 100 }];
      const mockAds = [{
        adId: 'YWQxMjM=', // base64 encoded 'ad123'
        message: 'SGVscCBKb2huIHRvIGZpeCB0aGVpciBjYXI=', // base64 encoded 'Help John to fix their car'
        encrypted: 1,
        reward: 50,
        expiresIn: 5,
        probability: 'U3VyZSB0aGluZw==', // base64 encoded 'Sure thing'
        probabilityValue: 0,
        viability: 0,
        reputationDirection: []
      }];
      const mockSolveResult = {
        success: true,
        lives: 5,
        gold: 60,
        score: 50,
        highScore: 50,
        turn: 2,
        message: 'Success!'
      };

      mockApi.investigateReputation.mockResolvedValue(mockReputation);
      mockApi.getShop.mockResolvedValue(mockShopItems);
      mockApi.getAds.mockResolvedValue(mockAds);
      mockApi.solveAd.mockResolvedValue(mockSolveResult);

      // Execute
      await game.nextMove();

      // Verify
      expect(mockApi.buyItem).not.toHaveBeenCalled();
      expect(mockApi.solveAd).toHaveBeenCalledWith('test-game-id', 'ad123');
      expect(game.gold).toBe(60);
      expect(game.score).toBe(50);
    });

    test('tries next ad if first ad fails', async () => {
      // Setup
      game.gold = 10;
      game.lives = 5;
      
      const mockReputation = { people: 1, state: 0, underworld: 0 };
      const mockShopItems = [{ id: 'sword', name: 'Sword', cost: 100 }];
      const mockAds = [
        {
          adId: 'ad1',
          message: 'Help John to fix their car',
          encrypted: 0,
          reward: 50,
          expiresIn: 5,
          probability: 'Sure thing',
          probabilityValue: 0,
          viability: 0,
          reputationDirection: []
        },
        {
          adId: 'ad2',
          message: 'Help Mary to sell their house',
          encrypted: 0,
          reward: 30,
          expiresIn: 3,
          probability: 'Piece of cake',
          probabilityValue: 0,
          viability: 0,
          reputationDirection: []
        }
      ];
      const mockSolveResult = {
        success: true,
        lives: 5,
        gold: 40,
        score: 30,
        highScore: 30,
        turn: 2,
        message: 'Success!'
      };

      mockApi.investigateReputation.mockResolvedValue(mockReputation);
      mockApi.getShop.mockResolvedValue(mockShopItems);
      mockApi.getAds.mockResolvedValue(mockAds);
      mockApi.solveAd
        .mockResolvedValueOnce(null as any) // First ad fails
        .mockResolvedValueOnce(mockSolveResult); // Second ad succeeds

      // Execute
      await game.nextMove();

      // Verify
      expect(mockApi.solveAd).toHaveBeenCalledTimes(2);
      expect(mockApi.solveAd).toHaveBeenNthCalledWith(1, 'test-game-id', 'ad1');
      expect(mockApi.solveAd).toHaveBeenNthCalledWith(2, 'test-game-id', 'ad2');
      expect(game.gold).toBe(40);
    });

    test('throws error when no actions are possible', async () => {
      // Setup
      game.gold = 10;
      game.lives = 5;
      
      const mockReputation = { people: 1, state: 0, underworld: 0 };
      const mockShopItems = [{ id: 'sword', name: 'Sword', cost: 100 }];
      const mockAds = [{
        adId: 'ad1',
        message: 'Help John to fix their car',
        encrypted: 0,
        reward: 50,
        expiresIn: 5,
        probability: 'Sure thing',
        probabilityValue: 0,
        viability: 0,
        reputationDirection: []
      }];

      mockApi.investigateReputation.mockResolvedValue(mockReputation);
      mockApi.getShop.mockResolvedValue(mockShopItems);
      mockApi.getAds.mockResolvedValue(mockAds);
      mockApi.solveAd.mockResolvedValue(null as any); // Ad fails

      // Execute & Verify
      await expect(game.nextMove()).rejects.toThrow('No ads or shop items available or could be used. Can\'t proceed.');
    });
  });
});