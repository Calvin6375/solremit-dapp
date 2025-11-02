# Project Structure

Complete file tree and purpose of each component.

```
solremit-dapp/
│
├── programs/                          # Anchor smart contract
│   └── remit_program/
│       ├── src/
│       │   └── lib.rs                # Main program logic
│       │       ├── initialize()      # Setup program state
│       │       ├── deposit()         # Deposit funds into escrow
│       │       ├── release()         # Release funds to receiver
│       │       └── cancel()          # Cancel and refund
│       └── Cargo.toml                # Rust dependencies
│
├── app/                              # React frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── Layout.tsx           # Main page layout
│   │   │   ├── DepositForm.tsx      # Deposit interface
│   │   │   ├── ReleaseForm.tsx      # Release interface
│   │   │   └── TransactionHistory.tsx # Transaction viewer
│   │   ├── idl/
│   │   │   └── remit_program.json   # Program interface definition
│   │   ├── App.tsx                  # Wallet provider wrapper
│   │   ├── main.tsx                 # Entry point
│   │   └── index.css                # Tailwind styles
│   ├── index.html                   # HTML template
│   ├── package.json                 # NPM dependencies
│   ├── vite.config.ts               # Vite configuration
│   ├── tailwind.config.js           # Tailwind CSS config
│   ├── tsconfig.json                # TypeScript config
│   └── .eslintrc.cjs                # ESLint rules
│
├── scripts/                          # Utility scripts
│   └── init-program.js              # Initialize program script
│
├── Anchor.toml                       # Anchor framework config
├── Cargo.toml                        # Rust workspace manifest
├── package.json                      # Root package.json
├── .gitignore                        # Git ignore rules
├── .env.example                      # Environment variables template
│
├── README.md                         # Main documentation
├── DEPLOYMENT.md                     # Deployment instructions
├── CONTRIBUTING.md                   # Contribution guidelines
├── PROJECT_STRUCTURE.md              # This file
└── LICENSE                           # MIT License
```

## Key Files Explained

### Smart Contract (`programs/remit_program/src/lib.rs`)

**Purpose**: Core Solana program logic for remittance operations.

**Functions**:
- `initialize`: Setup global state with fee configuration
- `deposit`: Create remittance and lock funds in escrow
- `release`: Transfer funds from escrow to receiver
- `cancel`: Allow sender to reclaim deposited funds

**Accounts**:
- `RemitState`: Global program state
- `Remittance`: Individual remittance record
- Escrow PDA: Holds funds until release

### Frontend Components

#### `app/src/App.tsx`
- Configures wallet providers (Phantom, etc.)
- Sets up Solana connection (devnet/mainnet)
- Provides context to child components

#### `app/src/components/Layout.tsx`
- Main page structure
- Header with wallet connect button
- Footer with project info
- Grid layout for forms and history

#### `app/src/components/DepositForm.tsx`
- Wallet connection UI
- Amount and receiver input fields
- Transaction submission
- Status messages and error handling

#### `app/src/components/ReleaseForm.tsx`
- Remittance ID lookup
- Display remittance details
- Release payment trigger
- Status validation

#### `app/src/components/TransactionHistory.tsx`
- Fetch program transactions
- Display in table format
- Links to Solscan explorer
- Filter and search

### Configuration Files

#### `Anchor.toml`
- Program cluster configuration
- Provider settings
- Build options
- Test configuration

#### `app/vite.config.ts`
- Vite bundler settings
- Dev server configuration
- Build optimizations

#### `app/tailwind.config.js`
- Tailwind CSS theme
- Custom color palette
- Responsive breakpoints

### IDL File

#### `app/src/idl/remit_program.json`
- Generated program interface
- Account structures
- Instruction parameters
- Event definitions

Used by frontend to:
- Generate TypeScript types
- Call program functions
- Parse account data
- Listen for events

### Deployment Scripts

#### `scripts/init-program.js`
- One-time program initialization
- Sets fee rate and authority
- Creates state PDA
- Verifies setup

## Data Flow

```
User Action → Frontend → Wallet → Solana → Smart Contract → Accounts → Events → Frontend → UI Update
```

## Security Considerations

1. **Program**: Rust compile-time safety
2. **Accounts**: PDA-based ownership
3. **Access Control**: Signature requirements
4. **Validation**: Status checks and constraints
5. **Frontend**: Input sanitization needed
6. **Wallet**: User approval for all transactions

## Environment

- **Development**: Solana Devnet
- **Testing**: Local validator
- **Production**: Solana Mainnet

## Build Process

1. `anchor build` → Compiles Rust → Generates IDL
2. `anchor deploy` → Uploads to chain
3. `npm install` → Frontend dependencies
4. `npm run dev` → Starts dev server
5. User connects wallet → Interacts with program

## File Sizes

Typical sizes:
- Rust program: ~150 KB
- Frontend bundle: ~500 KB (gzipped: ~150 KB)
- IDL: ~10 KB

## Dependencies

### Smart Contract
- `anchor-lang`: Core Anchor framework
- `anchor-spl`: SPL token operations
- `solana-program`: Solana runtime

### Frontend
- `@solana/web3.js`: Solana client
- `@coral-xyz/anchor`: Anchor client
- `@solana/wallet-adapter-*`: Wallet integration
- `react`: UI framework
- `tailwindcss`: Styling

## Common Operations

### Build
```bash
anchor build              # Compile program
cd app && npm run build   # Build frontend
```

### Deploy
```bash
anchor deploy --provider.cluster devnet
```

### Test
```bash
anchor test              # Test program
cd app && npm test       # Test frontend
```

### Run
```bash
cd app && npm run dev    # Start dev server
```

## Next Steps

See [README.md](README.md) for usage instructions and [DEPLOYMENT.md](DEPLOYMENT.md) for deployment guide.

