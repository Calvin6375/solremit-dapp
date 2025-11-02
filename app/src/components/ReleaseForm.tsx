import React, { useState, useCallback } from 'react';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { PublicKey, SystemProgram } from '@solana/web3.js';
import {
  TOKEN_PROGRAM_ID,
  getAssociatedTokenAddress,
  ASSOCIATED_TOKEN_PROGRAM_ID,
} from '@solana/spl-token';
import { Program, AnchorProvider } from '@coral-xyz/anchor';
import idl from '../idl/remit_program.json';

const PROGRAM_ID = new PublicKey('BXvHRKJpWK2vFTjCeRqoY2CqUDyP86hLr5zJBt1qKJkY');
const STATE_SEED = 'state';
const ESCROW_SEED = 'escrow';

const ReleaseForm: React.FC = () => {
  const { connection } = useConnection();
  const wallet = useWallet();
  
  const [remitId, setRemitId] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [status, setStatus] = useState<string>('');
  const [remittanceInfo, setRemittanceInfo] = useState<any>(null);

  const fetchRemittance = useCallback(async () => {
    if (!remitId) {
      setStatus('Please enter a Remittance ID');
      return;
    }

    try {
      const provider = new AnchorProvider(
        connection,
        wallet as any,
        { commitment: 'confirmed' }
      );
      const program = new Program(idl as any, PROGRAM_ID, provider);

      const [remittancePda] = PublicKey.findProgramAddressSync(
        [Buffer.from('remittance'), Buffer.from(remitId)],
        PROGRAM_ID
      );

      const remittance = await program.account.remittance.fetch(remittancePda);
      setRemittanceInfo({
        remitId: remittance.remitId.toString(),
        sender: remittance.sender.toString(),
        receiver: remittance.receiver.toString(),
        amount: remittance.amount.toNumber() / 1e6,
        status: remittance.status,
        timestamp: new Date(remittance.timestamp.toNumber() * 1000).toLocaleString(),
      });

      if (remittance.status.deposited !== undefined) {
        setStatus('Remittance ready for release');
      } else {
        setStatus('Remittance already processed');
      }
    } catch (err: any) {
      console.error(err);
      setStatus(`Error: ${err.message}`);
      setRemittanceInfo(null);
    }
  }, [connection, wallet, remitId]);

  const release = useCallback(async () => {
    if (!wallet.publicKey || !remitId || !remittanceInfo) {
      setStatus('Please fetch remittance info first');
      return;
    }

    try {
      setLoading(true);
      setStatus('Processing release...');

      const provider = new AnchorProvider(
        connection,
        wallet as any,
        { commitment: 'confirmed' }
      );
      const program = new Program(idl as any, PROGRAM_ID, provider);

      const [statePda] = PublicKey.findProgramAddressSync(
        [Buffer.from(STATE_SEED)],
        PROGRAM_ID
      );

      const [remittancePda] = PublicKey.findProgramAddressSync(
        [Buffer.from('remittance'), Buffer.from(remitId)],
        PROGRAM_ID
      );

      const [escrowPda] = PublicKey.findProgramAddressSync(
        [Buffer.from(ESCROW_SEED)],
        PROGRAM_ID
      );

      const mintPubkey = new PublicKey('EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v'); // USDC
      const receiverPubkey = new PublicKey(remittanceInfo.receiver);
      const receiverTokenAccount = await getAssociatedTokenAddress(
        mintPubkey,
        receiverPubkey,
        false,
        TOKEN_PROGRAM_ID,
        ASSOCIATED_TOKEN_PROGRAM_ID
      );

      const tx = await program.methods
        .release()
        .accounts({
          state: statePda,
          remittance: remittancePda,
          escrowAccount: escrowPda,
          receiverAccount: receiverTokenAccount,
          tokenProgram: TOKEN_PROGRAM_ID,
        })
        .rpc();

      setStatus(`Success! Transaction: ${tx}`);
      setRemittanceInfo(null);
    } catch (err: any) {
      console.error(err);
      setStatus(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [wallet, connection, remitId, remittanceInfo]);

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Remittance ID
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={remitId}
            onChange={(e) => setRemitId(e.target.value)}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            placeholder="Enter remittance ID"
          />
          <button
            onClick={fetchRemittance}
            disabled={loading}
            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:bg-gray-400 transition-colors"
          >
            Fetch
          </button>
        </div>
      </div>

      {remittanceInfo && (
        <div className="bg-gray-50 p-4 rounded-lg space-y-2 text-sm">
          <div><strong>Sender:</strong> {remittanceInfo.sender.slice(0, 8)}...{remittanceInfo.sender.slice(-8)}</div>
          <div><strong>Receiver:</strong> {remittanceInfo.receiver.slice(0, 8)}...{remittanceInfo.receiver.slice(-8)}</div>
          <div><strong>Amount:</strong> {remittanceInfo.amount} USDC</div>
          <div><strong>Status:</strong> {remittanceInfo.status.deposited !== undefined ? 'Deposited' : 'Processed'}</div>
          <div><strong>Created:</strong> {remittanceInfo.timestamp}</div>
        </div>
      )}

      <button
        onClick={release}
        disabled={loading || !wallet.connected || !remittanceInfo}
        className="w-full bg-green-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
      >
        {loading ? 'Processing...' : 'Release Payment'}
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
          Please connect your wallet to release payments
        </div>
      )}
    </div>
  );
};

export default ReleaseForm;

