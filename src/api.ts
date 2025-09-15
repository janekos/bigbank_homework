import axios from 'axios';

const apiClient = axios.create({
  baseURL: 'https://dragonsofmugloar.com/api/v2',
  timeout: 10000
});

export function startGame(): Promise<GameState> {
  return apiClient.post('/game/start').then(response => response.data);
}

export function getMessages(gameId: string): Promise<MessagesResponse> {
  return apiClient.get(`/${gameId}/messages`).then(response => response.data);
}

export function solveMessage(gameId: string, adId: string): Promise<SolveResponse> {
  return apiClient.post(`/${gameId}/solve/${adId}`).then(response => response.data);
}

export function investigateReputation(gameId: string): Promise<Reputation> {
  return apiClient.post(`/${gameId}/investigate/reputation`).then(response => response.data);
}

export function getShop(gameId: string): Promise<ShopResponse> {
  return apiClient.get(`/${gameId}/shop`).then(response => response.data);
}

export function buyItem(gameId: string, itemId: string): Promise<PurchaseResponse> {
  return apiClient.post(`/${gameId}/shop/buy/${itemId}`).then(response => response.data);
}