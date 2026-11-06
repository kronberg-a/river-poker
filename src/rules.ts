import {SIDE_RULES} from './sideRules';
import {EXTRA_RULES} from './extraRules';
export type RulePage = {
  title: string;
  subtitle: string;
  sections: { title: string; text: string }[];
  sources: { label: string; url: string }[];
};

const source = (label: string, path: string) => ({ label, url: `https://www.pokerstars.com/poker/games/${path}/` });

const actions = { title: 'Your actions', text: 'Check passes the action when you owe nothing. Call matches the current bet, or commits your remaining chips if you cannot cover it. Fold gives up this hand and its committed chips. Bet opens the betting; raise increases the current bet. The table shows legal amounts. A round ends when every remaining player has responded and matched the bet, or is all-in.' };
const showdown = { title: 'Winning, ties & all-ins', text: 'If everyone else folds, the last player wins without showing. Otherwise compare five-card hands at showdown. Higher ranks win; compare the relevant ranks and then kickers in descending order. Suits never break a showdown tie. Identical best hands share the pot. An all-in player can win only the pot covered by their contribution; further wagers form side pots. No chips are charged as rake.' };

export const RULES: Record<string, RulePage> = {
  ...SIDE_RULES,
  blackjack: {
    title:'Blackjack',subtitle:'You against the dealer. Get closer to 21 without going over.',
    sections:[
      {title:'Cards and the deal',text:'Six standard decks, freshly shuffled each round. Number cards count at face value; J, Q, K count as 10. An ace counts as 1 or 11, whichever gives the best total without busting. You and the dealer receive two cards; one dealer card stays hidden. The dealer checks immediately for a two-card blackjack.'},
      {title:'Actions and splits',text:'Hit takes another card. Stand ends your hand. Double on your first two cards: add your original bet, receive exactly one card and stand. An identical-rank pair can split once into two hands with equal bets. Play each hand in turn; doubling after a split is allowed. Split aces receive exactly one additional card each and stand. No re-splitting, insurance, surrender or side bets.'},
      {title:'Dealer and payouts',text:'The dealer draws below 17 and stands on all 17s, including soft 17. Busting over 21 loses immediately, even if the dealer also busts. An unsplit two-card 21 is blackjack and beats any other 21. Blackjack pays 3:2 profit, other wins 1:1, ties push and return the wager. Split-hand 21 pays 1:1. Half-chip payouts remain in your balance. Minimum bet 2 whole virtual chips, up to your available balance.'},
      {title:'Stacks and statistics',text:'Carry stacks keeps your balance between rounds; turning it off restores the selected starting stack for each round. When your balance is below 2 you can refill virtual chips. Statistics record one completed round, combining split-hand net results. A winning round flag means at least one hand won; pushes do not count as wins. Dealer behavior follows fixed rules and has no difficulty setting.'}
    ],sources:[{label:'Bicycle — Blackjack fundamentals (River house rules above apply)',url:'https://bicyclecards.com/how-to-play/blackjack/'}]
  },
  holdem: {
    title: "Texas Hold’em",
    subtitle: 'Two private cards. Five shared cards. No-limit betting.',
    sections: [
      { title: 'Make your hand', text: 'Each player receives two private cards. Make the strongest five-card hand from those cards and the five community cards. You may use both, one, or neither private card. Example: if the board itself is a royal flush, all players still in the hand tie.' },
      { title: 'Deal & betting order', text: 'The small and big blinds post before dealing. Preflop action starts left of the big blind. Then come the three-card flop, one-card turn, and one-card river, with a betting round after each. After the flop, action starts with the first active player left of the dealer button. Heads-up, the button posts the small blind, acts first preflop, and last after the flop.' },
      { title: 'No-limit wagers', text: 'You may bet up to your entire stack. A full opening bet is at least the big blind. A full raise must increase the bet by at least the previous full bet or raise increment. A smaller all-in is allowed, but does not automatically reopen raising for someone who has already acted.' },
      actions,
      showdown,
    ],
    sources: [source('Texas Hold’em rules', 'texas-holdem')],
  },
  omaha: {
    title: 'Omaha',
    subtitle: 'Four private cards. Exactly two must play. Pot-limit betting.',
    sections: [
      { title: 'Exactly two + exactly three', text: 'You receive four private cards. Every final hand must use exactly two private cards and exactly three community cards. You cannot play the board or use just one private card. This standalone table is Omaha High: the best high hand takes the pot.' },
      { title: 'A common trap', text: 'Four hearts on the board plus one heart in your hand is not a flush: you need two hearts in your hand and three on the board. Similarly, holding three aces does not let you use all three together.' },
      { title: 'Streets & action', text: 'Blinds, the button, preflop, flop, turn, river, and action order follow Hold’em. You start with four private cards instead of two. Every street has one betting round.' },
      { title: 'Pot-limit wagers', text: 'The opening minimum is the big blind. The maximum raise is the pot after first calling. If the pot is 100 and you face 20, call 20 to make 120, then raise by at most 120: total new chips committed are 140. Full minimum raises use the previous full raise increment. The controls enforce the pot limit and your stack.' },
      actions,
      showdown,
    ],
    sources: [source('Omaha High rules', 'omaha')],
  },
  draw: {
    title: 'Five-Card Draw',
    subtitle: 'Five hidden cards. One draw. No-limit betting.',
    sections: [
      { title: 'The deal', text: 'A dealer button and two blinds work as in Hold’em. Every player receives five private cards. There are no community cards. The first betting round starts with the player left of the big blind.' },
      { title: 'Choose what to replace', text: 'After the first betting round, each remaining player has one draw. Select zero to five cards to discard, then confirm. Selecting zero is called standing pat. You receive one replacement for each discarded card. There is no second draw. Discards are recycled only when the undealt deck cannot supply replacements; your own current discards cannot come straight back to you.' },
      { title: 'Final betting & result', text: 'The second betting round begins with the first active player left of the button. No-limit minimums and raises follow Hold’em. At showdown all five cards in your hand play. Ordinary high-hand rankings decide the winner: this is not lowball. Example: three kings beat two pairs, even if one pair is aces.' },
      actions,
      showdown,
    ],
    sources: [source('Five-Card Draw rules', 'draw')],
  },
  stud: {
    title: 'Seven-Card Stud',
    subtitle: 'Seven personal cards. Four visible. Fixed-limit betting.',
    sections: [
      { title: 'The deal & bring-in', text: 'Every player antes. Third street deals two cards down and one up. The lowest exposed card posts the bring-in; equal ranks use clubs, diamonds, hearts, then spades from lowest to highest. This suit order determines only the bring-in, never the winning hand. Action then continues clockwise.' },
      { title: 'Fourth through seventh street', text: 'Fourth, fifth, and sixth streets each add one exposed card and one betting round. Seventh street adds one private card and the final round. From fourth street, the strongest exposed poker hand acts first. At showdown choose any five of your seven cards. There is no shared board.' },
      { title: 'Fixed-limit wagers', text: 'Third and fourth streets use the small betting unit; fifth through seventh use double that unit. The app uses a fixed small unit on fourth street even when an exposed pair appears; it does not offer the optional double-sized fourth-street bet found at some Stud tables. Betting caps and exact chip stakes are listed under Table conventions.' },
      actions,
      showdown,
    ],
    sources: [source('Seven-Card Stud rules', 'stud')],
  },
  horse: {
    title: 'H.O.R.S.E.',
    subtitle: 'Five games in rotation. Every game uses fixed-limit betting.',
    sections: [
      { title: 'The rotation', text: 'Play eight hands each of Hold’em → Omaha Hi/Lo eight-or-better → Razz → Seven-Card Stud → Stud Hi/Lo eight-or-better, then repeat. The current game appears at the table. H.O.R.S.E. is a mixed-game format, not a separate hand-ranking system. All five games use fixed limits; standalone Hold’em and Omaha use different betting structures.' },
      { title: 'H — Limit Hold’em', text: 'Use the Hold’em deal and hand-building rules. Bets and raises use the small unit preflop and on the flop, then the big unit on the turn and river.' },
      { title: 'O — Omaha Hi/Lo', text: 'Four private cards and five shared cards. Use exactly two private cards plus three shared cards separately for high and low; the combinations can differ. Half the pot goes to high, half to the best qualifying low. A low needs five distinct ranks no higher than eight, counting aces as one. Without a qualifying low, high takes everything. The small unit applies preflop/flop; the big unit applies turn/river.' },
      { title: 'R — Razz', text: 'Use the Stud deal, but the lowest five-card ace-to-five hand wins the whole pot. There is no eight-high qualifier. Straights and flushes do not hurt a low; pairs do. The best hand is 5-4-3-2-A. Compare unpaired lows from their highest card down: 7-5-4-3-A beats 7-6-3-2-A. Aces are always low. The highest exposed third-street card brings in, using spades, hearts, diamonds, clubs for tied ranks from highest to lowest. From fourth street the lowest exposed hand acts first.' },
      { title: 'S — Stud High', text: 'Use the Seven-Card Stud rules: the lowest door card brings in and the strongest exposed hand opens later streets. The strongest five-card high hand wins.' },
      { title: 'E — Stud Eight-or-better', text: 'Use the Stud deal and action order. Choose any five personal cards for high and any five for low. Split the pot between high and a qualifying unpaired eight-high-or-lower hand. Aces are low for the low half, and straights/flushes do not count against it. No qualifying low means high wins everything. One player can win both halves, called a scoop.' },
      { title: 'Split pots & low ties', text: 'Compare qualifying lows from the highest rank down until a difference appears; the lower rank wins. For example, 6-4-3-2-A beats 6-5-3-2-A. Identical high or low hands split that share. An odd chip when dividing high and low goes to high; tied-share remainders follow the table’s seat-order convention.' },
      actions,
      showdown,
    ],
    sources: [source('H.O.R.S.E. rotation', 'horse'), source('Omaha Hi/Lo rules', 'omaha/high-low'), source('Razz rules', 'razz'), source('Stud Hi/Lo rules', 'stud/high-low')],
  },
};

export const HAND_RANKS = [
  { name: 'Royal flush', example: 'A♠ K♠ Q♠ J♠ 10♠', description: 'Ace-high straight flush. The strongest high hand.' },
  { name: 'Straight flush', example: '9♥ 8♥ 7♥ 6♥ 5♥', description: 'Five consecutive ranks in one suit. Highest top card wins.' },
  { name: 'Four of a kind', example: 'Q♠ Q♥ Q♦ Q♣ 7♠', description: 'Four equal ranks. Compare the four-card rank, then the kicker.' },
  { name: 'Full house', example: 'J♠ J♥ J♦ 4♣ 4♥', description: 'Three of one rank and two of another. Compare trips, then the pair.' },
  { name: 'Flush', example: 'A♦ J♦ 8♦ 6♦ 3♦', description: 'Five of one suit. Compare all five ranks from highest down.' },
  { name: 'Straight', example: '8♠ 7♥ 6♦ 5♣ 4♠', description: 'Five consecutive ranks. A-2-3-4-5 is the lowest straight; aces cannot wrap around.' },
  { name: 'Three of a kind', example: '10♠ 10♥ 10♦ K♣ 2♥', description: 'Three equal ranks. Compare trips, then both kickers.' },
  { name: 'Two pair', example: 'K♠ K♥ 6♦ 6♣ A♥', description: 'Compare the higher pair, lower pair, then kicker.' },
  { name: 'One pair', example: 'A♠ A♥ J♦ 8♣ 3♥', description: 'Compare the pair, then the three kickers from highest down.' },
  { name: 'High card', example: 'A♠ J♥ 9♦ 6♣ 2♥', description: 'No ranked combination. Compare all five cards from highest down.' },
];

export const HAND_RANKS_SOURCE = source('High and low hand rankings', 'rules/hand-rankings');

Object.assign(RULES, EXTRA_RULES);

// Explicit table conventions are separate from the general rules above.
for (const [variant, page] of Object.entries(RULES)) {
  if (!['holdem','omaha','draw','stud','horse'].includes(variant)) continue;
  const stakes = variant === 'stud'
    ? 'Every player antes 2 chips; the bring-in is 5. Small bets are 20 and big bets are 40.'
    : variant === 'horse'
      ? 'Hold’em and Omaha Hi/Lo use 10/20 blinds with 20/40 fixed betting units. Stud games use an ante of 2, bring-in of 5, and the same 20/40 units.'
      : 'Small blind: 10 chips. Big blind: 20 chips.';
  const cap = variant === 'stud' || variant === 'horse'
    ? ' Each fixed-limit round permits an opening bet plus three full raises, including heads-up. Completing the bring-in counts as the opening full bet.'
    : '';
  page.sections.push({
    title: 'Table conventions',
    text: stakes + cap + ' Choose 1–5 bots and Easy, Medium, or Hard play. The deck has 52 cards and no jokers. All chips are virtual. In reset mode every seat returns to the chosen starting stack before each hand. Carry mode keeps stacks between hands; a new set of starting stacks is issued if you go broke or fewer than two seats have chips. Otherwise broke bot seats sit out. Tied shares give leftover chips clockwise after the button; in high/low games the high half receives the first odd chip. Equal exposed hands act in seat order clockwise after the button.',
  });
}
