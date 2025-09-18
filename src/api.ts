import axios, { AxiosResponse, AxiosError } from 'axios';
import config from './config';

const apiClient = axios.create({
  baseURL: config.api.baseUrl,
  timeout: config.api.timeout
});

async function withRetry<T>(
  requestFn: () => Promise<AxiosResponse<T>>,
  retryCount = 0,
  shouldThrowError = true
): Promise<T> {
  try {
    const response = await requestFn();
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError;
      
      if (axiosError.response?.status === 429 && retryCount < config.api.maxRetries) {
        console.log(`Rate limited (429), retrying... attempt ${retryCount + 1}/${config.api.maxRetries}`);
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, retryCount) * 1000));
        return withRetry(requestFn, retryCount + 1);
      }
      
      console.error('API Request failed:', JSON.stringify({
        status: axiosError.response?.status,
        statusText: axiosError.response?.statusText,
        url: axiosError.config?.url,
        method: axiosError.config?.method,
        data: axiosError.config?.data,
        responseBody: axiosError.response?.data
      }));
    }

    if (shouldThrowError) throw error;

    return null as unknown as T;
  }
}

export default {
  startGame(): Promise<GameState> {
    return withRetry(() => apiClient.post('/game/start'));
  },

  getAds(gameId: string): Promise<Ad[]> {
    return withRetry(() => apiClient.get(`/${gameId}/messages`));
  },

  // Advances turn - consumes turn whether success or failure
  solveAd(gameId: string, adId: string): Promise<SolveResponse> {
    return withRetry(() => apiClient.post(`/${gameId}/solve/${adId}`), 0, false);
  },

  // Advances turn
  investigateReputation(gameId: string): Promise<Reputation> {
    return withRetry(() => apiClient.post(`/${gameId}/investigate/reputation`));
  },

  getShop(gameId: string): Promise<ShopItem[]> {
    return withRetry(() => apiClient.get(`/${gameId}/shop`));
  },

  // Advances turn - even if purchase fails
  buyItem(gameId: string, itemId: string): Promise<PurchaseResponse> {
    return withRetry(() => apiClient.post(`/${gameId}/shop/buy/${itemId}`), 0, false);
  }
};