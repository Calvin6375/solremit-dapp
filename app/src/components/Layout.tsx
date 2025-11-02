import React from 'react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import DepositForm from './DepositForm';
import ReleaseForm from './ReleaseForm';
import TransactionHistory from './TransactionHistory';

const Layout: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <header className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-indigo-600">SolRemit</h1>
            <p className="text-sm text-gray-600">Cross-Border Remittance on Solana</p>
          </div>
          <WalletMultiButton />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 text-center">
          <h2 className="text-4xl font-bold text-gray-900 mb-2">
            Send Money Across Borders
          </h2>
          <p className="text-lg text-gray-600">
            Decentralized remittance powered by Solana blockchain
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-2xl font-semibold text-gray-800 mb-4">
              Deposit Funds
            </h3>
            <DepositForm />
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-2xl font-semibold text-gray-800 mb-4">
              Release Payment
            </h3>
            <ReleaseForm />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-2xl font-semibold text-gray-800 mb-4">
            Transaction History
          </h3>
          <TransactionHistory />
        </div>
      </main>

      <footer className="bg-gray-800 text-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center">
          <p className="text-sm">
            © 2024 SolRemit. Built on Solana Devnet for demonstration purposes.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;

