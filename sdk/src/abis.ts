import { parseAbi } from "viem";

const CREATE_PARAMS =
  "(string name, string symbol, uint24 tradeFeePips, bool listingOn, uint32 windowSecs, bytes32 salt, uint16 burnBps, string image, string description, string website, string twitter, string telegram, string discord, string metadataURI)";
const POOL_KEY = "(address currency0, address currency1, uint24 fee, int24 tickSpacing, address hooks)";

export const integratorRouterAbi = parseAbi([
  `function buyWithHype(${POOL_KEY} key, uint256 minTokens, address to, address integrator, uint16 feeBps) payable returns (uint256 tokens, uint256 fee)`,
  `function buyExactTokensWithHype(${POOL_KEY} key, uint256 tokensOut, address to, address integrator, uint16 feeBps) payable returns (uint256 tokens, uint256 spentGross)`,
  `function sellForHype(${POOL_KEY} key, uint256 tokensIn, uint256 minHypeOut, address to, address integrator, uint16 feeBps) returns (uint256 hypeOut, uint256 fee)`,
  `function buyWithQuote(${POOL_KEY} key, uint256 quoteIn, uint256 minTokens, address to, address integrator, uint16 feeBps) returns (uint256 tokens, uint256 fee)`,
  `function buyExactTokensWithQuote(${POOL_KEY} key, uint256 tokensOut, uint256 maxQuoteIn, address to, address integrator, uint16 feeBps) returns (uint256 tokens, uint256 spentGross)`,
  `function sellForQuote(${POOL_KEY} key, uint256 tokensIn, uint256 minQuoteOut, address to, address integrator, uint16 feeBps) returns (uint256 quoteOut, uint256 fee)`,
  `function createHypeCoin(${CREATE_PARAMS} p, address integrator) returns (uint256 coinId, address token)`,
  `function createQuoteCoin(${CREATE_PARAMS} p, address quote, address integrator) returns (uint256 coinId, address token)`,
  `function createQuoteCoinAt(${CREATE_PARAMS} p, address quote, int24 startTick, address integrator) returns (uint256 coinId, address token)`,
  "function registerLaunch(address factory, uint256 coinId, address integrator)",
  "function launchIntegratorOf(address factory, uint256 coinId) view returns (address)",
  "function MAX_INTEGRATOR_FEE_BPS() view returns (uint16)",
  "event IntegratorLaunch(address indexed integrator, address indexed factory, uint256 indexed coinId, address token, address creator, address quote, bool viaRouter)",
  "event IntegratorTrade(address indexed integrator, uint256 indexed coinId, address indexed trader, address recipient, address quote, bool isBuy, uint256 quoteAmount, uint256 coinAmount, uint256 integratorFee, uint16 feeBps)",
]);

/** CurveLaunchFactory (HYPE curve launches) and the fair-launch LaunchFactory share these. */
export const hypeFactoryAbi = parseAbi([
  `function createCoin(${CREATE_PARAMS} p) payable returns (uint256 coinId, address token)`,
  `function poolKey(uint256 coinId) view returns (${POOL_KEY})`,
  "function stage(uint256 coinId) view returns (uint8)",
  "function tokenOf(uint256 coinId) view returns (address)",
  "function listingOn(uint256 coinId) view returns (bool)",
  "function window(uint256 coinId) view returns (uint64 openAt, uint64 closeAt)",
  "function progressBps(uint256 coinId) view returns (uint256)",
  "function canGraduate(uint256 coinId) view returns (bool)",
  "function curveClosed(uint256 coinId) view returns (bool)",
  "function curveLiquidity(uint256 coinId) view returns (uint256)",
  "function graduationLiquidityOf(uint256 coinId) view returns (uint256)",
  "event CoinCreated(uint256 indexed coinId, address indexed token, address indexed creator, uint24 tradeFeePips, bool listingOn, uint64 openAt, uint64 closeAt)",
]);

export const quoteFactoryAbi = parseAbi([
  `function createCoin(${CREATE_PARAMS} p, address quote, uint256 commitAmount) returns (uint256 coinId, address token)`,
  `function createCoinAt(${CREATE_PARAMS} p, address quote, uint256 commitAmount, int24 startTick) returns (uint256 coinId, address token)`,
  `function poolKey(uint256 coinId) view returns (${POOL_KEY})`,
  "function stage(uint256 coinId) view returns (uint8)",
  "function tokenOf(uint256 coinId) view returns (address)",
  "function quoteOf(uint256 coinId) view returns (address)",
  "function window(uint256 coinId) view returns (uint64 openAt, uint64 closeAt)",
  "event CoinCreated(uint256 indexed coinId, address indexed token, address indexed creator, address quote, uint24 tradeFeePips, bool listingOn, uint64 openAt, uint64 closeAt)",
]);

export const hypeRouterAbi = parseAbi([
  `function swapExactHypeForTokens(${POOL_KEY} key, uint256 minTokens) payable returns (uint256 tokens)`,
  `function swapExactTokensForHype(${POOL_KEY} key, uint256 tokensIn, uint256 minHype) returns (uint256 hypeOut)`,
]);

export const quoteRouterAbi = parseAbi([
  `function buyExactIn(${POOL_KEY} key, uint256 quoteIn, uint256 minTokens, address to) returns (uint256 tokens)`,
  `function sellExactIn(${POOL_KEY} key, uint256 tokensIn, uint256 minQuote, address to) returns (uint256 quoteOut)`,
]);

export const creatorFeesAbi = parseAbi([
  "function acceptCreator(uint256 coinId)",
  "function creatorOf(uint256 coinId) view returns (address)",
  "function pendingCreator(uint256 coinId) view returns (address)",
]);

export const v4QuoterAbi = parseAbi([
  `function quoteExactInputSingle((${POOL_KEY} poolKey, bool zeroForOne, uint128 exactAmount, bytes hookData) params) returns (uint256 amountOut, uint256 gasEstimate)`,
]);

export const erc20Abi = parseAbi([
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function totalSupply() view returns (uint256)",
  "function balanceOf(address) view returns (uint256)",
  "function allowance(address owner, address spender) view returns (uint256)",
  "function approve(address spender, uint256 amount) returns (bool)",
]);

/** StockVault: the keeper-posted price of a stock token. */
export const stockVaultAbi = parseAbi([
  "function price() view returns (uint256)",
  "function priceAt() view returns (uint64)",
  "function maxAge() view returns (uint32)",
  "function paused() view returns (bool)",
  "function previewMint(uint256 usdcIn) view returns (uint256)",
  "function previewRedeem(uint256 tokensIn) view returns (uint256)",
]);
