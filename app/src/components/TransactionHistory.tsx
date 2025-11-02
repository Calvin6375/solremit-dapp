import React, { useState, useCallback } from 'react';
import { useConnection } from '@solana/wallet-adapter-react';
import { PublicKey } from '@solana/web3.js';
import { Program, AnchorProvider } from '@coral-xyz/anchor';
import idl from '../idl/remit_program.json';

const PROGRAM_ID = new PublicKey('BXvHRKJpWK2vFTjCeRqoY2CqUDyP86hLr5zJBt1qKJkY');

const TransactionHistory: React.FC = () => {
  const { connection } = useConnection();
  const [loading, setLoading] = useState<boolean>(false);
  const [history, setHistory] = useState<any[]>([]);
  const [status, setStatus] = useState<string>('');

  const fetchHistory = useCallback(async () => {
    try {
      setLoading(true);
      setStatus('Fetching transaction history...');

      // Fetch events
      const signatures = await connection.getSignaturesForAddress(PROGRAM_ID, { limit: 50 });
      
      const transactions = [];
      for (const sigInfo of signatures.slice(0, 10)) {
        const tx = await connection.getTransaction(sigInfo.signature, {
          commitment: 'confirmed',
          maxSupportedTransactionVersion: 0,
        });
        
        if (tx) {
          transactions.push({
            signature: sigInfo.signature,
            blockTime: sigInfo.blockTime,
            status: sigInfo.err ? 'Failed' : 'Success',
          });
        }
      }

      setHistory(transactions);
      setStatus(`Found ${transactions.length} transactions`);
    } catch (err: any) {
      console.error(err);
      setStatus(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [connection]);

  return (
    <div className="space-y-4">
      <button
        onClick={fetchHistory}
        disabled={loading}
        className="w-full bg-indigo-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
      >
        {loading ? 'Loading...' : 'Fetch Transaction History'}
      </button>

      {status && (
        <div className="p-3 rounded-lg text-sm bg-blue-100 text-blue-800">
          {status}
        </div>
      )}

      {history.length > 0 && (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Signature
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Link
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {history.map((tx, idx) => (
                <tr key={idx}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-mono">
                    {tx.signature.slice(0, 16)}...
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {tx.blockTime ? new Date(tx.blockTime * 1000).toLocaleString() : 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      tx.status === 'Success' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {tx.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <a
                      href={`https://solscan.io/tx/${tx.signature}?cluster=devnet`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-indigo-600 hover:text-indigo-900"
                    >
                      View on Solscan
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default TransactionHistory;

