const anchor = require("@coral-xyz/anchor");
const { PublicKey } = require("@solana/web3.js");

async function main() {
  // Configure the client
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);

  // Load the program
  const program = anchor.workspace.RemitProgram;
  const wallet = provider.wallet;

  console.log("Initializing SolRemit program...");
  console.log("Wallet:", wallet.publicKey.toString());

  // Derive state PDA
  const [statePda] = await PublicKey.findProgramAddressSync(
    [Buffer.from("state")],
    program.programId
  );

  console.log("State PDA:", statePda.toString());

  // Initialize with 25 bps fee (0.25%)
  const tx = await program.methods
    .initialize(new anchor.BN(25))
    .accounts({
      state: statePda,
      feeAccount: wallet.publicKey,
      authority: wallet.publicKey,
      systemProgram: anchor.web3.SystemProgram.programId,
    })
    .rpc();

  console.log("✅ Initialization successful!");
  console.log("Transaction:", tx);

  // Fetch state
  const state = await program.account.remitState.fetch(statePda);
  console.log("\nProgram State:");
  console.log("  Authority:", state.authority.toString());
  console.log("  Fee Account:", state.feeAccount.toString());
  console.log("  Fee (bps):", state.feeBps.toString());
  console.log("  Total Remittances:", state.totalRemittances.toString());
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

