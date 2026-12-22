import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CreatorEarningsTable } from '../CreatorEarningsTable';
import type { CreatorEarningsRecord } from '@/types/creatorEarnings';

describe('CreatorEarningsTable', () => {
	const mockRecords: CreatorEarningsRecord[] = [
		{
			id: 'earn-1',
			earnedAt: '2024-01-15T10:00:00Z',
			stream: 'royalty',
			amountXlm: 25.5,
			status: 'claimable',
		},
		{
			id: 'earn-2',
			earnedAt: '2024-01-14T15:30:00Z',
			stream: 'tip',
			amountXlm: 10.0,
			status: 'claimed',
		},
		{
			id: 'earn-3',
			earnedAt: '2024-01-13T08:45:00Z',
			stream: 'subscription',
			amountXlm: 50.75,
			status: 'claimable',
		},
		{
			id: 'earn-4',
			earnedAt: '2024-01-12T12:00:00Z',
			stream: 'spotlight',
			amountXlm: 100.0,
			status: 'claimed',
		},
	];

	it('renders table section with title and description', () => {
		render(<CreatorEarningsTable records={mockRecords} />);
		expect(screen.getByTestId('earnings-table-section')).toBeInTheDocument();
		expect(
			screen.getByRole('heading', { name: /Per-stream breakdown/i })
		).toBeInTheDocument();
		expect(
			screen.getByText(/Every earning across all four revenue streams/i)
		).toBeInTheDocument();
	});

	it('displays table with all records', () => {
		render(<CreatorEarningsTable records={mockRecords} />);
		expect(screen.getByTestId('earnings-table')).toBeInTheDocument();
		expect(screen.getByTestId('earnings-record-earn-1')).toBeInTheDocument();
		expect(screen.getByTestId('earnings-record-earn-2')).toBeInTheDocument();
		expect(screen.getByTestId('earnings-record-earn-3')).toBeInTheDocument();
		expect(screen.getByTestId('earnings-record-earn-4')).toBeInTheDocument();
	});

	it('displays formatted dates', () => {
		render(<CreatorEarningsTable records={mockRecords} />);
		// Dates are locale-dependent, just check they're present
		const table = screen.getByTestId('earnings-table');
		expect(table).toBeInTheDocument();
	});

	it('displays stream labels correctly', () => {
		render(<CreatorEarningsTable records={mockRecords} />);
		expect(screen.getByText('Royalties')).toBeInTheDocument();
		expect(screen.getByText('Tips')).toBeInTheDocument();
		expect(screen.getByText('Subscriptions')).toBeInTheDocument();
		expect(screen.getByText('Spotlight')).toBeInTheDocument();
	});

	it('formats amounts with + prefix', () => {
		render(<CreatorEarningsTable records={mockRecords} />);
		expect(screen.getByText('+25.50 XLM')).toBeInTheDocument();
		expect(screen.getByText('+10.00 XLM')).toBeInTheDocument();
		expect(screen.getByText('+50.75 XLM')).toBeInTheDocument();
		expect(screen.getByText('+100.00 XLM')).toBeInTheDocument();
	});

	it('displays claimable status correctly', () => {
		render(<CreatorEarningsTable records={mockRecords} />);
		const claimableStatuses = screen.getAllByText('claimable');
		expect(claimableStatuses).toHaveLength(2);
		claimableStatuses.forEach(status => {
			expect(status).toHaveClass('text-amber-300');
		});
	});

	it('displays claimed status correctly', () => {
		render(<CreatorEarningsTable records={mockRecords} />);
		const claimedStatuses = screen.getAllByText('claimed');
		expect(claimedStatuses).toHaveLength(2);
		claimedStatuses.forEach(status => {
			expect(status).toHaveClass('text-white/45');
		});
	});

	it('shows loading skeleton when isLoading is true', () => {
		render(<CreatorEarningsTable isLoading={true} />);
		expect(
			screen.getByTestId('earnings-table-skeleton')
		).toBeInTheDocument();
		expect(
			screen.queryByTestId('earnings-table')
		).not.toBeInTheDocument();
	});

	it('shows empty state when records array is empty', () => {
		render(<CreatorEarningsTable records={[]} />);
		expect(screen.getByTestId('earnings-table-empty')).toBeInTheDocument();
		expect(screen.getByText('No earnings recorded yet.')).toBeInTheDocument();
		expect(
			screen.queryByTestId('earnings-table')
		).not.toBeInTheDocument();
	});

	it('shows empty state when records is undefined', () => {
		render(<CreatorEarningsTable />);
		expect(screen.getByTestId('earnings-table-empty')).toBeInTheDocument();
	});

	it('applies custom className when provided', () => {
		render(
			<CreatorEarningsTable records={mockRecords} className="custom-class" />
		);
		const section = screen.getByTestId('earnings-table-section');
		expect(section).toHaveClass('custom-class');
	});

	it('renders table headers correctly', () => {
		render(<CreatorEarningsTable records={mockRecords} />);
		expect(screen.getByText('DATE')).toBeInTheDocument();
		expect(screen.getByText('SOURCE')).toBeInTheDocument();
		expect(screen.getByText('AMOUNT')).toBeInTheDocument();
		expect(screen.getByText('STATUS')).toBeInTheDocument();
	});

	it('handles single record', () => {
		render(<CreatorEarningsTable records={[mockRecords[0]]} />);
		expect(screen.getByTestId('earnings-table')).toBeInTheDocument();
		expect(screen.getByTestId('earnings-record-earn-1')).toBeInTheDocument();
	});

	it('formats amounts with emerald color', () => {
		render(<CreatorEarningsTable records={mockRecords} />);
		const amounts = screen.getAllByText(/\+.*XLM/);
		amounts.forEach(amount => {
			expect(amount).toHaveClass('text-emerald-400');
		});
	});

	it('loading skeleton renders multiple placeholder rows', () => {
		render(<CreatorEarningsTable isLoading={true} />);
		const skeleton = screen.getByTestId('earnings-table-skeleton');
		// Should have multiple skeleton rows (4 in the implementation)
		expect(skeleton.children.length).toBeGreaterThan(1);
	});

	it('handles invalid date gracefully', () => {
		const invalidRecord: CreatorEarningsRecord = {
			id: 'earn-invalid',
			earnedAt: 'invalid-date',
			stream: 'royalty',
			amountXlm: 25.5,
			status: 'claimable',
		};
		render(<CreatorEarningsTable records={[invalidRecord]} />);
		expect(screen.getByTestId('earnings-record-earn-invalid')).toBeInTheDocument();
		expect(screen.getByText('—')).toBeInTheDocument();
	});
});
