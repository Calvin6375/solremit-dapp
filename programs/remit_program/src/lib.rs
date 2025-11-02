use anchor_lang::prelude::*;
use anchor_spl::token::{self, Token, TokenAccount, Transfer};

declare_id!("BXvHRKJpWK2vFTjCeRqoY2CqUDyP86hLr5zJBt1qKJkY");

#[program]
pub mod remit_program {
    use super::*;

    pub fn initialize(ctx: Context<Initialize>, fee_bps: u16) -> Result<()> {
        let state = &mut ctx.accounts.state;
        state.authority = ctx.accounts.authority.key();
        state.fee_account = ctx.accounts.fee_account.key();
        state.fee_bps = fee_bps;
        state.total_remittances = 0;
        state.bump = ctx.bumps.get("state").unwrap().clone();
        
        msg!("Initialized SolRemit with fee: {} bps", fee_bps);
        Ok(())
    }

    pub fn deposit(
        ctx: Context<Deposit>,
        amount: u64,
        receiver: Pubkey,
        remit_id: u64,
    ) -> Result<()> {
        let state = &mut ctx.accounts.state;
        let clock = Clock::get()?;

        // Calculate fee (basis points)
        let fee_amount = (amount as u128)
            .checked_mul(state.fee_bps as u128)
            .unwrap()
            .checked_div(10000)
            .unwrap() as u64;
        
        let transfer_amount = amount.checked_sub(fee_amount).unwrap();

        // Transfer fee to fee account
        if fee_amount > 0 {
            let cpi_accounts = Transfer {
                from: ctx.accounts.sender_account.to_account_info(),
                to: ctx.accounts.fee_account.to_account_info(),
                authority: ctx.accounts.sender.to_account_info(),
            };
            let cpi_program = ctx.accounts.token_program.to_account_info();
            let cpi_ctx = CpiContext::new(cpi_program, cpi_accounts);
            token::transfer(cpi_ctx, fee_amount)?;
        }

        // Transfer remaining amount to escrow
        let cpi_accounts = Transfer {
            from: ctx.accounts.sender_account.to_account_info(),
            to: ctx.accounts.escrow_account.to_account_info(),
            authority: ctx.accounts.sender.to_account_info(),
        };
        let cpi_program = ctx.accounts.token_program.to_account_info();
        let cpi_ctx = CpiContext::new(cpi_program, cpi_accounts);
        token::transfer(cpi_ctx, transfer_amount)?;

        // Create remittance record
        let remittance = Remittance {
            remit_id,
            sender: ctx.accounts.sender.key(),
            receiver,
            amount: transfer_amount,
            fee_amount,
            timestamp: clock.unix_timestamp,
            status: RemittanceStatus::Deposited,
        };

        ctx.accounts.remittance.set_inner(remittance);
        state.total_remittances = state.total_remittances
            .checked_add(1)
            .unwrap();

        emit!(RemitDeposited {
            remit_id,
            sender: ctx.accounts.sender.key(),
            receiver,
            amount: transfer_amount,
            fee_amount,
            timestamp: clock.unix_timestamp,
        });

        msg!("Remittance deposited: ID={}, Amount={}, Fee={}", remit_id, transfer_amount, fee_amount);
        Ok(())
    }

    pub fn release(ctx: Context<Release>) -> Result<()> {
        let remittance = &ctx.accounts.remittance;
        require!(
            remittance.status == RemittanceStatus::Deposited,
            ErrorCode::InvalidStatus
        );

        let clock = Clock::get()?;

        // Transfer from escrow to receiver
        let seeds = &[
            b"escrow",
            &[ctx.accounts.state.bump],
        ];
        let signer = &[&seeds[..]];

        token::transfer(
            CpiContext::new_with_signer(
                ctx.accounts.token_program.to_account_info(),
                Transfer {
                    from: ctx.accounts.escrow_account.to_account_info(),
                    to: ctx.accounts.receiver_account.to_account_info(),
                    authority: ctx.accounts.state.to_account_info(),
                },
                signer,
            ),
            remittance.amount,
        )?;

        // Update remittance status
        let remittance = &mut ctx.accounts.remittance;
        remittance.status = RemittanceStatus::Released;
        remittance.released_at = clock.unix_timestamp;

        emit!(RemitReleased {
            remit_id: remittance.remit_id,
            receiver: remittance.receiver,
            amount: remittance.amount,
            timestamp: clock.unix_timestamp,
        });

        msg!("Remittance released: ID={}", remittance.remit_id);
        Ok(())
    }

    pub fn cancel(ctx: Context<Cancel>) -> Result<()> {
        let remittance = &ctx.accounts.remittance;
        require!(
            remittance.status == RemittanceStatus::Deposited,
            ErrorCode::InvalidStatus
        );
        require!(
            remittance.sender == ctx.accounts.sender.key(),
            ErrorCode::Unauthorized
        );

        let clock = Clock::get()?;

        // Transfer back to sender
        let seeds = &[
            b"escrow",
            &[ctx.accounts.state.bump],
        ];
        let signer = &[&seeds[..]];

        token::transfer(
            CpiContext::new_with_signer(
                ctx.accounts.token_program.to_account_info(),
                Transfer {
                    from: ctx.accounts.escrow_account.to_account_info(),
                    to: ctx.accounts.sender_account.to_account_info(),
                    authority: ctx.accounts.state.to_account_info(),
                },
                signer,
            ),
            remittance.amount,
        )?;

        // Update status
        let remittance = &mut ctx.accounts.remittance;
        remittance.status = RemittanceStatus::Cancelled;
        remittance.released_at = clock.unix_timestamp;

        emit!(RemitCancelled {
            remit_id: remittance.remit_id,
            sender: remittance.sender,
            amount: remittance.amount,
            timestamp: clock.unix_timestamp,
        });

        msg!("Remittance cancelled: ID={}", remittance.remit_id);
        Ok(())
    }
}

#[derive(Accounts)]
pub struct Initialize<'info> {
    #[account(
        init,
        payer = authority,
        space = 8 + RemitState::LEN,
        seeds = [b"state"],
        bump
    )]
    pub state: Account<'info, RemitState>,
    
    /// CHECK: This is the fee account, will be validated in program
    #[account(mut)]
    pub fee_account: AccountInfo<'info>,
    
    #[account(mut)]
    pub authority: Signer<'info>,
    
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
#[instruction(amount: u64, receiver: Pubkey, remit_id: u64)]
pub struct Deposit<'info> {
    #[account(
        seeds = [b"state"],
        bump = state.bump
    )]
    pub state: Account<'info, RemitState>,
    
    #[account(
        init,
        payer = sender,
        space = 8 + Remittance::LEN,
        seeds = [b"remittance", remit_id.to_le_bytes().as_ref()],
        bump
    )]
    pub remittance: Account<'info, Remittance>,
    
    #[account(mut)]
    pub sender: Signer<'info>,
    
    #[account(mut)]
    pub sender_account: Account<'info, TokenAccount>,
    
    #[account(
        mut,
        seeds = [b"escrow"],
        bump = state.bump,
        token::mint = sender_account.mint,
    )]
    pub escrow_account: Account<'info, TokenAccount>,
    
    /// CHECK: Fee account
    #[account(mut)]
    pub fee_account: AccountInfo<'info>,
    
    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct Release<'info> {
    #[account(
        seeds = [b"state"],
        bump = state.bump
    )]
    pub state: Account<'info, RemitState>,
    
    #[account(mut)]
    pub remittance: Account<'info, Remittance>,
    
    #[account(
        mut,
        seeds = [b"escrow"],
        bump = state.bump,
    )]
    pub escrow_account: Account<'info, TokenAccount>,
    
    #[account(mut)]
    pub receiver_account: Account<'info, TokenAccount>,
    
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct Cancel<'info> {
    #[account(
        seeds = [b"state"],
        bump = state.bump
    )]
    pub state: Account<'info, RemitState>,
    
    #[account(mut)]
    pub remittance: Account<'info, Remittance>,
    
    pub sender: Signer<'info>,
    
    #[account(
        mut,
        seeds = [b"escrow"],
        bump = state.bump,
    )]
    pub escrow_account: Account<'info, TokenAccount>,
    
    #[account(mut)]
    pub sender_account: Account<'info, TokenAccount>,
    
    pub token_program: Program<'info, Token>,
}

#[account]
pub struct RemitState {
    pub authority: Pubkey,
    pub fee_account: Pubkey,
    pub fee_bps: u16,
    pub total_remittances: u64,
    pub bump: u8,
}

impl RemitState {
    pub const LEN: usize = 32 + 32 + 2 + 8 + 1; // authority + fee_account + fee_bps + total_remittances + bump
}

#[account]
pub struct Remittance {
    pub remit_id: u64,
    pub sender: Pubkey,
    pub receiver: Pubkey,
    pub amount: u64,
    pub fee_amount: u64,
    pub timestamp: i64,
    pub released_at: i64,
    pub status: RemittanceStatus,
}

impl Remittance {
    pub const LEN: usize = 8 + 32 + 32 + 8 + 8 + 8 + 8 + 1; // remit_id + sender + receiver + amount + fee_amount + timestamp + released_at + status
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, PartialEq, Eq)]
pub enum RemittanceStatus {
    Deposited = 0,
    Released = 1,
    Cancelled = 2,
}

#[event]
pub struct RemitDeposited {
    pub remit_id: u64,
    pub sender: Pubkey,
    pub receiver: Pubkey,
    pub amount: u64,
    pub fee_amount: u64,
    pub timestamp: i64,
}

#[event]
pub struct RemitReleased {
    pub remit_id: u64,
    pub receiver: Pubkey,
    pub amount: u64,
    pub timestamp: i64,
}

#[event]
pub struct RemitCancelled {
    pub remit_id: u64,
    pub sender: Pubkey,
    pub amount: u64,
    pub timestamp: i64,
}

#[error_code]
pub enum ErrorCode {
    #[msg("Invalid status for this operation")]
    InvalidStatus,
    #[msg("Unauthorized")]
    Unauthorized,
}

