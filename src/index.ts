import { Game } from './Game';

async function main() {
  const game = new Game();
  await game.start();
  
  let iterations = 0;

  while (!game.isGameOver()) {
    iterations++;

    console.log('Iteration:', iterations, ' | Rep: ', game.getReputationString(), ' | Status: ', game.getStatusString());
    await game.nextMove();
    console.log('-----------------------------------');
  }

  console.log('Game over! Final status: ', game.getStatusString());
}

main().catch(console.error);
