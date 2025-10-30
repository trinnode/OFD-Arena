import {
  Client,
  PrivateKey,
  AccountId,
  TokenCreateTransaction,
  TokenType,
  TokenSupplyType,
  Hbar,
} from "@hashgraph/sdk";
import dotenv from "dotenv";

dotenv.config();

async function createFungibleToken() {
  // Initialize client
  const operatorId = AccountId.fromString(process.env.OPERATOR_ACCOUNT_ID);
  const operatorKey = PrivateKey.fromString(process.env.OPERATOR_PRIVATE_KEY);

  const client = Client.forTestnet();
  client.setOperator(operatorId, operatorKey);

  console.log("🚀 Creating Fungible Token...\n");

  try {
    // Create the fungible token
    const tokenCreateTx = new TokenCreateTransaction()
      .setTokenName("Undisputed FODF")
      .setTokenSymbol("UFODF")
      .setTokenType(TokenType.FungibleCommon)
      .setDecimals(8)
      .setInitialSupply(1000000 * 100000000)
      .setTreasuryAccountId(operatorId)
      .setSupplyType(TokenSupplyType.Infinite)
      .setSupplyKey(operatorKey)
      .setAdminKey(operatorKey)
      .setMaxTransactionFee(new Hbar(30));

    // Freeze with client
    const frozenTx = await tokenCreateTx.freezeWith(client);

    // Sign and execute
    const signedTx = await frozenTx.sign(operatorKey);
    const response = await signedTx.execute(client);
    const receipt = await response.getReceipt(client);

    const tokenId = receipt.tokenId;

    console.log("✅ Fungible Token Created!");
    console.log(`📝 Token ID: ${tokenId}`);
    console.log(
      `📝 EVM Address: 0x${(tokenId.num * 1).toString(16).padStart(40, "0")}`
    );
    console.log(
      `🔗 View on HashScan: https://hashscan.io/testnet/token/${tokenId}\n`
    );

    console.log("🔄 Token automatically associated with treasury account");

    client.close();
    return tokenId.toString();
  } catch (error) {
    console.error("❌ Error creating token:", error.message);
    console.error(error);
    client.close();
    process.exit(1);
  }
}

createFungibleToken();
