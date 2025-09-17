export const probabilityRanks: Record<string, number> = {
  "Sure thing": 10,
  "Piece of cake": 9,
  "Walk in the park": 8,
  "Quite likely": 7,
  "Hmmm....": 6,
  "Gamble": 5,
  "Risky": 4,
  "Playing with fire": 3,
  "Rather detrimental": 2,
  "Suicide mission": 1
};

export const messagePatterns: Record<string, RegExp> = {
  stealAndShare: /^Steal .+ delivery to .+ and share some of the profits with the people\.$/,
  steal: /^Steal .+ from .+$/,
  help: /^Help .+ (to|from) .+$/,
  escort: /^Escort .+ to .+ in .+ where they can meet with their long lost .+$/,
  create: /^Create an advertisement campaign for .+ to promote their .+ based business$/,
  rescue: /^Rescue .+$/,
};

export const messagePatternKeys = Object.keys(messagePatterns);