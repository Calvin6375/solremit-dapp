import React, { useState, useCallback } from 'react';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { PublicKey, SystemProgram, SYSVAR_RENT_PUBKEY } from '@solana/web3.js';
import {
  TOKEN_PROGRAM_ID,
  getAssociatedTokenAddress,
  ASSOCIATED_TOKEN_PROGRAM_ID,
} from '@solana/spl-token';
import { Program, AnchorProvider, web3, BN } from '@coral-xyz/anchor';
import idl from '../idl/remit_program.json';

const PROGRAM_ID = new PublicKey('BXvHRKJpWK2vFTjCeRqoY2CqUDyP86hLr5zJBt1qKJkY');
const STATE_SEED = 'state';
const ESCROW_SEED = 'escrow';

const DepositForm: React.FC = () => {
  const { connection } = useConnection();
  const wallet = useWallet();
  
  const [amount, setAmount] = useState<string>('');
  const [receiver, setReceiver] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [status, setStatus] = useState<string>('');

  const deposit = useCallback(async () => {
    if (!wallet.publicKey || !amount || !receiver) {
      setStatus('Please fill all fields');
      return;
    }

    try {
      setLoading(true);
      setStatus('Processing...');

      const provider = new AnchorProvider(
        connection,
        wallet as any,
        { commitment: 'confirmed' }
      );
      const program = new Program(idl as any, PROGRAM_ID, provider);

      // Generate remit ID
      const remitId = Date.now();
      
      // Derive PDAs
      const [statePda] = PublicKey.findProgramAddressSync(
        [Buffer.from(STATE_SEED)],
        PROGRAM_ID
      );

      const [remittancePda] = PublicKey.findProgramAddressSync(
        [Buffer.from('remittance'), Buffer.from(remitId.toString())],
        PROGRAM_ID
      );

      const [escrowPda] = PublicKey.findProgramAddressSync(
        [Buffer.from(ESCROW_SEED)],
        PROGRAM_ID
      );

      // Get sender token account
      const mintPubkey = new PublicKey('EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v'); // USDC
      const senderTokenAccount = await getAssociatedTokenAddress(
        mintPubkey,
        wallet.publicKey,
        false,
        TOKEN_PROGRAM_ID,
        ASSOCIATED_TOKEN_PROGRAM_ID
      );

      // Get fee account from state
      const state = await program.account.remitState.fetch(statePda);
      const feeAccount = state.feeAccount as PublicKey;

      const amountBN = new BN(parseFloat(amount) * 1e6); // USDC has 6 decimals

      const tx = await program.methods
        .deposit(amountBN, new PublicKey(receiver), new BN(remitId))
        .accounts({
          state: statePda,
          remittance: remittancePda,
          sender: wallet.publicKey,
          senderAccount: senderTokenAccount,
          escrowAccount: escrowPda,
          feeAccount: feeAccount,
          tokenProgram: TOKEN_PROGRAM_ID,
          systemProgram: SystemProgram.programId,
        })
        .rpc();

      setStatus(`Success! Transaction: ${tx}`);
      setAmount('');
      setReceiver('');
    } catch (err: any) {
      console.error(err);
      setStatus(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [wallet, connection, amount, receiver]);

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Amount (USDC)
        </label>
        <input
          type="number"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          placeholder="100.00"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Receiver Wallet Address
        </label>
        <input
          type="text"
          value={receiver}
          onChange={(e) => setReceiver(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          placeholder="Enter Solana wallet address"
        />
      </div>

      <button
        onClick={deposit}
        disabled={loading || !wallet.connected}
        className="w-full bg-indigo-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
      >
        {loading ? 'Processing...' : 'Deposit Funds'}
      </button>

      {status && (
        <div className={`p-3 rounded-lg text-sm ${
          status.includes('Success') 
            ? 'bg-green-100 text-green-800' 
            : status.includes('Error') || status.includes('Please')
            ? 'bg-red-100 text-red-800'
            : 'bg-blue-100 text-blue-800'
        }`}>
          {status}
        </div>
      )}

      {!wallet.connected && (
        <div className="text-sm text-gray-600 text-center">
          Please connect your wallet to deposit funds
        </div>
      )}
    </div>
  );
};

export default DepositForm;

