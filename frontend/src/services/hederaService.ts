import {
  Client,
  AccountId,
  PrivateKey,
  TokenId,
  ContractId,
  ContractExecuteTransaction,
  ContractCallQuery,
  TokenAssociateTransaction,
  Hbar,
  AccountBalanceQuery,
} from "@hashgraph/sdk";

/// @dev Hedera service for wallet and contract interactions
export class HederaService {
  private client: Client;
  private accountId: AccountId | null = null;
  private privateKey: PrivateKey | null = null;

  constructor() {
    // Initialize Hedera client for testnet
    this.client = Client.forTestnet();
  }

  /// @notice Initialize service with wallet credentials
  async initialize(accountId: string, privateKey: string): Promise<string> {
    try {
      this.accountId = AccountId.fromString(accountId);
      this.privateKey = PrivateKey.fromString(privateKey);

      this.client.setOperator(this.accountId, this.privateKey);

      return this.accountId.toString();
    } catch (error) {
      console.error("Hedera initialization failed:", error);
      throw new Error("Failed to initialize Hedera client");
    }
  }

  /// @notice Associate token with user account
  async associateToken(tokenId: string): Promise<void> {
    try {
      if (!this.accountId || !this.privateKey) {
        throw new Error("Client not initialized");
      }

      const transaction = await new TokenAssociateTransaction()
        .setAccountId(this.accountId)
        .setTokenIds([TokenId.fromString(tokenId)])
        .freezeWith(this.client);

      const signTx = await transaction.sign(this.privateKey);
      const txResponse = await signTx.execute(this.client);
      await txResponse.getReceipt(this.client);
    } catch (error) {
      console.error("Token association failed:", error);
      throw error;
    }
  }

  /// @notice Execute contract function
  async executeContractFunction(
    contractId: string,
    functionName: string,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    params: any[],
    gas: number = 1000000
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ): Promise<any> {
    try {
      if (!this.accountId) {
        throw new Error("Client not initialized");
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const transaction = new ContractExecuteTransaction()
        .setContractId(ContractId.fromString(contractId))
        .setGas(gas)
        .setFunction(functionName, params as any);

      const txResponse = await transaction.execute(this.client);
      const receipt = await txResponse.getReceipt(this.client);

      return receipt;
    } catch (error) {
      console.error("Contract execution failed:", error);
      throw error;
    }
  }

  /// @notice Query contract function (read-only)
  async queryContractFunction(
    contractId: string,
    functionName: string,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    params: any[] = []
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ): Promise<any> {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const query = new ContractCallQuery()
        .setContractId(ContractId.fromString(contractId))
        .setGas(100000)
        .setFunction(functionName, params as any);

      const result = await query.execute(this.client);
      return result;
    } catch (error) {
      console.error("Contract query failed:", error);
      throw error;
    }
  }

  /// @notice Get account balance
  async getBalance(): Promise<Hbar> {
    try {
      if (!this.accountId) {
        throw new Error("Client not initialized");
      }

      const balance = await new AccountBalanceQuery()
        .setAccountId(this.accountId)
        .execute(this.client);

      return balance.hbars;
    } catch (error) {
      console.error("Balance fetch failed:", error);
      throw error;
    }
  }

  /// @notice Get Hedera client
  getClient(): Client {
    return this.client;
  }

  /// @notice Get current account ID
  getAccountId(): string | null {
    return this.accountId?.toString() || null;
  }

  /// @notice Check if initialized
  isInitialized(): boolean {
    return this.accountId !== null && this.privateKey !== null;
  }
}

// Singleton instance
export const hederaService = new HederaService();
