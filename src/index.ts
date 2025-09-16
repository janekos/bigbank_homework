import api from './api';
import { Game } from './Game';

async function main() {
  const game = new Game();
  await game.start();
  console.log('Game started:', game.getStatus());

  while (!game.isGameOver()) {
    await game.nextMove();

    // const messages = await api.getMessages(gameState.gameId);
    // console.log('Messages:', messages);

    // if (messages.length > 0) {
    //   const result = await api.solveMessage(gameState.gameId, messages[0].adId);
    //   console.log('Solve result:', result);
    // }

    // const reputation = await api.investigateReputation(gameState.gameId);
    // console.log('Reputation:', reputation);

    // const shopItems = await api.getShop(gameState.gameId);
    // console.log('Shop items:', shopItems);

    // if (shopItems.length > 0) {
    //   const purchase = await api.buyItem(gameState.gameId, shopItems[0].id);
    //   console.log('Purchase result:', purchase);
    // }
  }
}

main().catch(console.error);