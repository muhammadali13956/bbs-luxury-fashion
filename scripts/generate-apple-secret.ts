/**
 * Apple "Sign in with Apple" does not use a static client secret —
 * it requires a JWT signed with your Apple private key (.p8),
 * valid for a maximum of 6 months. Run this script whenever it
 * expires and paste the output into APPLE_CLIENT_SECRET in .env.local.
 *
 * Prerequisites (from https://developer.apple.com):
 *   1. An Apple Developer account (paid, $99/yr)
 *   2. A registered App ID with "Sign in with Apple" enabled
 *   3. A Services ID (this is your APPLE_CLIENT_ID)
 *   4. A Sign in with Apple private key downloaded as AuthKey_XXXX.p8
 *
 * Usage:
 *   APPLE_TEAM_ID=xxx APPLE_KEY_ID=xxx APPLE_CLIENT_ID=xxx \
 *   APPLE_PRIVATE_KEY_PATH=./AuthKey_XXXX.p8 npm run generate:apple-secret
 */
import fs from "fs";
import jwt from "jsonwebtoken";

const teamId = process.env.APPLE_TEAM_ID;
const keyId = process.env.APPLE_KEY_ID;
const clientId = process.env.APPLE_CLIENT_ID;
const privateKeyPath = process.env.APPLE_PRIVATE_KEY_PATH;

if (!teamId || !keyId || !clientId || !privateKeyPath) {
  console.error(
    "Missing one of APPLE_TEAM_ID, APPLE_KEY_ID, APPLE_CLIENT_ID, APPLE_PRIVATE_KEY_PATH."
  );
  process.exit(1);
}

const privateKey = fs.readFileSync(privateKeyPath, "utf8");

const secret = jwt.sign({}, privateKey, {
  algorithm: "ES256",
  expiresIn: "180d",
  issuer: teamId,
  audience: "https://appleid.apple.com",
  subject: clientId,
  keyid: keyId,
});

console.log("\nAPPLE_CLIENT_SECRET=\n");
console.log(secret);
console.log("\nExpires in ~180 days — re-run this script before then.\n");
