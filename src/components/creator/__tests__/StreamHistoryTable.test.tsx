import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StreamHistoryTable } from '../StreamHistoryTable';
import type { StreamWithdrawal } from '@/types/stream';

describe('StreamHistoryTable', () => {
	const mockWithdrawals: StreamWithdrawal[] = [
		{
			id: 'tx-1',
			timestamp: '2024-01-15T10:30:00Z',
			amountXlm: 100.5,
			feeXlm: 0.5,
			netAmountXlm: 100.0,
			txHash: 'ABC123DEF456GHI789JKL012MNO345PQR678STU901VWX234YZ567',
			explorerUrl: 'https://stellar.expert/explorer/testnet/tx/ABC123',
		},
		{
			id: 'tx-2',
			timestamp: '2024-01-10T14:20:00Z',
			amountXlm: 50.25,
			feeXlm: 0.25,
			netAmountXlm: 50.0,
			txHash: 'DEF456GHI789JKL012MNO345PQR678STU901VWX234YZ567ABC123',
			explorerUrl: 'https://stellar.expert/explorer/testnet/tx/DEF456',
		},
	];

	it('renders table with withdrawal data', () => {
		render(<StreamHistoryTable withdrawals={mockWithdrawals} />);
		expect(screen.getByTestId('stream-history-table')).toBeInTheDocument();
		expect(screen.getByText('Withdrawal History')).toBeInTheDocument();
	});

	it('displays withdrawal amounts correctly', () => {
		render(<StreamHistoryTable withdrawals={mockWithdrawals} />);
		expect(screen.getByText('100.50 XLM')).toBeInTheDocument();
		expect(screen.getByText('50.25 XLM')).toBeInTheDocument();
	});

	it('displays fees correctly', () => {
		render(<StreamHistoryTable withdrawals={mockWithdrawals} />);
		expect(screen.getByText('0.5000 XLM')).toBeInTheDocument();
		expect(screen.getByText('0.2500 XLM')).toBeInTheDocument();
	});

	it('displays net amounts correctly', () => {
		render(<StreamHistoryTable withdrawals={mockWithdrawals} />);
		expect(screen.getByText('100.00 XLM')).toBeInTheDocument();
		expect(screen.getByText('50.00 XLM')).toBeInTheDocument();
	});

	it('formats timestamps with date and time', () => {
		render(<StreamHistoryTable withdrawals={mockWithdrawals} />);
		const rows = screen.getAllByTestId(/withdrawal-row-/);
		expect(rows).toHaveLength(2);
		// Dates will be formatted according to locale, so just check they exist
		expect(rows[0]).toHaveTextContent(/1\/15\/2024|15\/1\/2024/);
		expect(rows[1]).toHaveTextContent(/1\/10\/2024|10\/1\/2024/);
	});

	it('renders transaction links with correct hrefs', () => {
		render(<StreamHistoryTable withdrawals={mockWithdrawals} />);
		const link1 = screen.getByTestId('tx-link-tx-1');
		const link2 = screen.getByTestId('tx-link-tx-2');

		expect(link1).toHaveAttribute(
			'href',
			'https://stellar.expert/explorer/testnet/tx/ABC123'
		);
		expect(link2).toHaveAttribute(
			'href',
			'https://stellar.expert/explorer/testnet/tx/DEF456'
		);
		expect(link1).toHaveAttribute('target', '_blank');
		expect(link1).toHaveAttribute('rel', 'noopener noreferrer');
	});

	it('displays shortened transaction hashes', () => {
		render(<StreamHistoryTable withdrawals={mockWithdrawals} />);
		// shortenAddress should truncate the hash
		expect(screen.getByTestId('tx-link-tx-1')).toHaveTextContent(/ABC123/);
		expect(screen.getByTestId('tx-link-tx-2')).toHaveTextContent(/DEF456/);
	});

	it('shows empty state when withdrawals array is empty', () => {
		render(<StreamHistoryTable withdrawals={[]} />);
		expect(screen.getByTestId('withdrawals-empty-state')).toBeInTheDocument();
		expect(
			screen.getByText('No past withdrawals recorded for this stream.')
		).toBeInTheDocument();
		expect(
			screen.queryByTestId('stream-history-table')
		).not.toBeInTheDocument();
	});

	it('renders each withdrawal row with correct test id', () => {
		render(<StreamHistoryTable withdrawals={mockWithdrawals} />);
		expect(screen.getByTestId('withdrawal-row-tx-1')).toBeInTheDocument();
		expect(screen.getByTestId('withdrawal-row-tx-2')).toBeInTheDocument();
	});

	it('highlights net payout with emerald color', () => {
		render(<StreamHistoryTable withdrawals={mockWithdrawals} />);
		const rows = screen.getAllByTestId(/withdrawal-row-/);
		rows.forEach(row => {
			const netAmount = row.querySelector('.text-emerald-400');
			expect(netAmount).toBeInTheDocument();
		});
	});
});
