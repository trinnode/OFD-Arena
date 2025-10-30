import {
  Client,
  PrivateKey,
  AccountId,
  TokenCreateTransaction,
  TokenType,
  TokenSupplyType,
  Hbar,
} from '@hashgraph/sdk';
import dotenv from 'dotenv';

dotenv.config();

async function createNFTToken() {
  // Initialize client
  const operatorId = AccountId.fromString(process.env.OPERATOR_ACCOUNT_ID);
  const operatorKey = PrivateKey.fromString(process.env.OPERATOR_PRIVATE_KEY);
  
  const client = Client.forTestnet();
  client.setOperator(operatorId, operatorKey);

  console.log('🎨 Creating NFT Token...\n');

  try {
    // Create the NFT token
    const nftCreateTx = new TokenCreateTransaction()
      .setTokenName('Undisputed')
      .setTokenSymbol('UDP')
      .setTokenType(TokenType.NonFungibleUnique)
      .setDecimals(0)
      .setInitialSupply(0)
      .setTreasuryAccountId(operatorId)
      .setSupplyType(TokenSupplyType.Infinite)
      .setSupplyKey(operatorKey)
      .setAdminKey(operatorKey)
      .setMaxTransactionFee(new Hbar(30));

    // Freeze with client
    const frozenTx = await nftCreateTx.freezeWith(client);
    
    // Sign and execute
    const signedTx = await frozenTx.sign(operatorKey);
    const response = await signedTx.execute(client);
    const receipt = await response.getReceipt(client);

    const nftTokenId = receipt.tokenId;

    console.log('✅ NFT Token Created!');
    console.log(`📝 NFT Token ID: ${nftTokenId}`);
    console.log(`📝 EVM Address: 0x${(nftTokenId.num * 1).toString(16).padStart(40, '0')}`);
    console.log(`🔗 View on HashScan: https://hashscan.io/testnet/token/${nftTokenId}\n`);

    console.log('�� Note: You can now mint individual NFTs using this token ID');

    client.close();
    return nftTokenId.toString();
  } catch (error) {
    console.error('❌ Error creating NFT token:', error.message);
    console.error(error);
    client.close();
    process.exit(1);
  }
}

createNFTToken();
