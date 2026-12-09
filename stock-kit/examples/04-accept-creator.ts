// Sandbox only. A coin created through the router is held by the router first, which proposes the launcher as
// creator. Until the launcher calls acceptCreator, creator fees are not theirs.
import { loadEnv, makeClients, requireSandbox } from "../src/env.js";
import { loadState } from "../src/state.js";
import { check, step } from "../src/log.js";
import { zeroAddress } from "viem";

const env = loadEnv();
requireSandbox(env);
const { haven, publicClient } = makeClients(env);
const coinId = BigInt(loadState().coinId);

step("Accept the creator role");
const before = await haven.pendingCreator(coinId);
console.log(`pending creator: ${before}`);
check(before.toLowerCase() === env.account.address.toLowerCase(), "the launcher is the pending creator");

const hash = await haven.acceptCreator(coinId);
const rc = await publicClient.waitForTransactionReceipt({ hash });
check(rc.status === "success", "acceptCreator confirmed");

const after = await haven.pendingCreator(coinId);
check(after === zeroAddress, "pending creator is cleared once accepted");
