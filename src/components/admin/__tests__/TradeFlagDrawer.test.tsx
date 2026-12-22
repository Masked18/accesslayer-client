import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import TradeFlagDrawer from '../TradeFlagDrawer';
import * as useTradeFlagsModule from '@/hooks/useTradeFlags';
import type { TradeFlag } from '@/types/tradeFlags';

vi.mock('@/hooks/useTradeFlags', () => ({
	useReviewTradeFlag: vi.fn(),
}));

describe('TradeFlagDrawer', () => {
	let mockMutate: ReturnType<typeof vi.fn>;

	const mockFlag: TradeFlag = {
		id: 'flag-1',
		rule: 'Rapid Trade Sequence',
		score: 85,
		fundingSource: {
			address: 'GABC123456789012345678901234567890123456789012345678',
			label: 'Suspicious Wallet',
		},
		relatedTrades: [
			{
				id: 'trade-1',
				timestamp: '2024-01-15T10:00:00Z',
				buyer: 'GBUYER12345678901234567890123456789012345678901234',
				seller: 'GSELLER1234567890123456789012345678901234567890123',
				keyId: 'key-1',
				amount: '100 keys',
			},
			{
				id: 'trade-2',
				timestamp: '2024-01-15T10:05:00Z',
				buyer: 'GBUYER12345678901234567890123456789012345678901234',
				seller: 'GSELLER1234567890123456789012345678901234567890123',
				keyId: 'key-1',
				amount: '50 keys',
			},
		],
	};

	beforeEach(() => {
		mockMutate = vi.fn();
		vi.mocked(useTradeFlagsModule.useReviewTradeFlag).mockReturnValue({
			mutate: mockMutate,
			isPending: false,
		} as ReturnType<typeof useTradeFlagsModule.useReviewTradeFlag>);
	});

	const renderDrawer = (flag: TradeFlag | null, onClose = vi.fn()) =>
		render(
			<MemoryRouter>
				<TradeFlagDrawer flag={flag} onClose={onClose} />
			</MemoryRouter>
		);

	it('renders nothing when flag is null', () => {
		const { container } = renderDrawer(null);
		expect(container).toBeEmptyDOMElement();
	});

	it('renders drawer with flag details', () => {
		renderDrawer(mockFlag);
		expect(
			screen.getByRole('heading', { name: /Flag: Rapid Trade Sequence/i })
		).toBeInTheDocument();
		expect(screen.getByText(/Score: 85/i)).toBeInTheDocument();
	});

	it('displays funding source with link', () => {
		renderDrawer(mockFlag);
		expect(screen.getByText('Suspicious Wallet')).toBeInTheDocument();
		const link = screen.getByRole('link', { name: /Suspicious Wallet/i });
		expect(link).toHaveAttribute('href', expect.stringContaining('GABC12'));
	});

	it('displays funding source address when label is missing', () => {
		const flagWithoutLabel: TradeFlag = {
			...mockFlag,
			fundingSource: {
				...mockFlag.fundingSource!,
				label: undefined,
			},
		};
		renderDrawer(flagWithoutLabel);
		expect(screen.getByText(/GABC12…5678/)).toBeInTheDocument();
	});

	it('shows Unknown when funding source is null', () => {
		const flagWithoutSource: TradeFlag = {
			...mockFlag,
			fundingSource: null,
		};
		renderDrawer(flagWithoutSource);
		expect(screen.getByText('Unknown')).toBeInTheDocument();
	});

	it('displays related trades in chronological order', () => {
		renderDrawer(mockFlag);
		const timeline = screen.getByTestId('timeline');
		expect(timeline).toBeInTheDocument();
		const trades = timeline.querySelectorAll('li');
		expect(trades).toHaveLength(2);
	});

	it('formats trade timestamps correctly', () => {
		renderDrawer(mockFlag);
		// Dates will be formatted according to locale
		expect(screen.getAllByRole('time')).toHaveLength(2);
	});

	it('displays shortened wallet addresses in trades', () => {
		renderDrawer(mockFlag);
		expect(screen.getAllByText(/GBUYER…1234/)).toHaveLength(2);
		expect(screen.getAllByText(/GSELLER…0123/)).toHaveLength(2);
	});

	it('shows "None" when no related trades exist', () => {
		const flagWithoutTrades: TradeFlag = {
			...mockFlag,
			relatedTrades: [],
		};
		renderDrawer(flagWithoutTrades);
		expect(screen.getByText('None')).toBeInTheDocument();
	});

	it('renders note textarea', () => {
		renderDrawer(mockFlag);
		expect(screen.getByLabelText(/Note \(required\)/i)).toBeInTheDocument();
		expect(screen.getByRole('textbox')).toHaveAttribute('id', 'flag-note');
	});

	it('allows typing in note field', () => {
		renderDrawer(mockFlag);
		const textarea = screen.getByRole('textbox');
		fireEvent.change(textarea, { target: { value: 'Review note' } });
		expect(textarea).toHaveValue('Review note');
	});

	it('disables Confirm button when note is empty', () => {
		renderDrawer(mockFlag);
		const confirmButton = screen.getByRole('button', { name: /Confirm/i });
		expect(confirmButton).toBeDisabled();
	});

	it('disables Dismiss button when note is empty', () => {
		renderDrawer(mockFlag);
		const dismissButton = screen.getByRole('button', { name: /Dismiss/i });
		expect(dismissButton).toBeDisabled();
	});

	it('enables buttons when note is provided', () => {
		renderDrawer(mockFlag);
		const textarea = screen.getByRole('textbox');
		fireEvent.change(textarea, { target: { value: 'Test note' } });

		const confirmButton = screen.getByRole('button', { name: /Confirm/i });
		const dismissButton = screen.getByRole('button', { name: /Dismiss/i });
		expect(confirmButton).not.toBeDisabled();
		expect(dismissButton).not.toBeDisabled();
	});

	it('trims whitespace from note before enabling buttons', () => {
		renderDrawer(mockFlag);
		const textarea = screen.getByRole('textbox');
		fireEvent.change(textarea, { target: { value: '   ' } });

		const confirmButton = screen.getByRole('button', { name: /Confirm/i });
		expect(confirmButton).toBeDisabled();
	});

	it('submits confirm decision with note', () => {
		const onClose = vi.fn();
		renderDrawer(mockFlag, onClose);
		const textarea = screen.getByRole('textbox');
		fireEvent.change(textarea, { target: { value: 'Confirmed as suspicious' } });
		fireEvent.click(screen.getByRole('button', { name: /Confirm/i }));

		expect(mockMutate).toHaveBeenCalledWith(
			{
				id: 'flag-1',
				decision: 'confirm',
				note: 'Confirmed as suspicious',
			},
			expect.any(Object)
		);
		expect(onClose).toHaveBeenCalled();
	});

	it('submits dismiss decision with note', () => {
		const onClose = vi.fn();
		renderDrawer(mockFlag, onClose);
		const textarea = screen.getByRole('textbox');
		fireEvent.change(textarea, { target: { value: 'False positive' } });
		fireEvent.click(screen.getByRole('button', { name: /Dismiss/i }));

		expect(mockMutate).toHaveBeenCalledWith(
			{
				id: 'flag-1',
				decision: 'dismiss',
				note: 'False positive',
			},
			expect.any(Object)
		);
		expect(onClose).toHaveBeenCalled();
	});

	it('trims note before submitting', () => {
		const onClose = vi.fn();
		renderDrawer(mockFlag, onClose);
		const textarea = screen.getByRole('textbox');
		fireEvent.change(textarea, { target: { value: '  Test note  ' } });
		fireEvent.click(screen.getByRole('button', { name: /Confirm/i }));

		expect(mockMutate).toHaveBeenCalledWith(
			expect.objectContaining({ note: 'Test note' }),
			expect.any(Object)
		);
	});

	it('clears note after submission', () => {
		const onClose = vi.fn();
		renderDrawer(mockFlag, onClose);
		const textarea = screen.getByRole('textbox');
		fireEvent.change(textarea, { target: { value: 'Test note' } });
		fireEvent.click(screen.getByRole('button', { name: /Confirm/i }));

		expect(textarea).toHaveValue('');
	});

	it('closes drawer when overlay is clicked', () => {
		const onClose = vi.fn();
		renderDrawer(mockFlag, onClose);
		const overlay = document.querySelector('.fixed.inset-0');
		if (overlay) {
			fireEvent.click(overlay);
		}
		expect(onClose).toHaveBeenCalled();
	});

	it('displays trade amounts and key IDs', () => {
		renderDrawer(mockFlag);
		expect(screen.getAllByText(/100 keys/)).toHaveLength(1);
		expect(screen.getAllByText(/50 keys/)).toHaveLength(1);
		expect(screen.getAllByText(/key-1/)).toHaveLength(2);
	});

	it('sorts related trades chronologically (oldest first)', () => {
		const unorderedFlag: TradeFlag = {
			...mockFlag,
			relatedTrades: [
				{
					id: 'trade-2',
					timestamp: '2024-01-15T10:05:00Z',
					buyer: 'GBUYER',
					seller: 'GSELLER',
					keyId: 'key-1',
					amount: '50 keys',
				},
				{
					id: 'trade-1',
					timestamp: '2024-01-15T10:00:00Z',
					buyer: 'GBUYER',
					seller: 'GSELLER',
					keyId: 'key-1',
					amount: '100 keys',
				},
			],
		};
		renderDrawer(unorderedFlag);
		const trades = screen.getAllByRole('listitem');
		// First trade should have 100 keys (earlier timestamp)
		expect(trades[0]).toHaveTextContent('100 keys');
		expect(trades[1]).toHaveTextContent('50 keys');
	});
});
