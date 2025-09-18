## BigBank Homework

This TypeScript implementation for a coding assignment at BigBank. Its a game that involves managing ads, shop items, and player state to get the highest score possible.

To run this app install NodeJs at least version 18.14.2 and run these commands: 
- `npm install`,
- `npm run build`
- `npm run start`.

You can adjust some settings in .env file, to try to get a higher score. Current setup should give you around 2000 points on average.

For the most part you can ignore Scripts folder. It contains some helper scripts I used to collect ad data and analyze it.

### Possible Improvements
- I haven't fully utilized ad's popularity aspect. Some ads raise some popularity types and others lower them. This could be used to create a more dynamic ad selection strategy.
- Investigate if ad messages can possibly match them with shop items to create combos for extra points.
- Ad viability calculation could be improved. Currently I just multiplied bunch of factors together. A more sophisticated approach could yield better results.
- Possible shop items sort improvements.