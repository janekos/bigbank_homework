import axios from 'axios';

const apiClient = axios.create({
  baseURL: 'https://dragonsofmugloar.com/api/v2',
  timeout: 10000
});

export default {
  startGame(): Promise<GameState> {
    return apiClient.post('/game/start').then(response => response.data);
  },

  getAds(gameId: string): Promise<Ad[]> {
    return apiClient.get(`/${gameId}/messages`).then(response => response.data);
  },

  // Advances turn - consumes turn whether success or failure
  solveAd(gameId: string, adId: string): Promise<SolveResponse> {
    return apiClient.post(`/${gameId}/solve/${adId}`).then(response => response.data);
  },

  // Advances turn
  investigateReputation(gameId: string): Promise<Reputation> {
    return apiClient.post(`/${gameId}/investigate/reputation`).then(response => response.data);
  },

  getShop(gameId: string): Promise<ShopItem[]> {
    return apiClient.get(`/${gameId}/shop`).then(response => response.data);
  },

  // Advances turn - even if purchase fails
  buyItem(gameId: string, itemId: string): Promise<PurchaseResponse> {
    return apiClient.post(`/${gameId}/shop/buy/${itemId}`).then(response => response.data);
  }
};