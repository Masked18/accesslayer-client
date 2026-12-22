import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ReferralHoldsSummaryStrip } from '../ReferralHoldsSummaryStrip';
import type { ReferralHoldsSummary } from '@/services/adminReferralHolds.service';

describe('ReferralHoldsSummaryStrip', () => {
	const mockSummary: ReferralHoldsSummary = {
		held: 42,
		released: 128,
		rejected: 5,
	};

	it('renders all three summary cards', () => {
		render(<ReferralHoldsSummaryStrip summary={mockSummary} />);
		expect(
			screen.getByTestId('referral-holds-summary-held')
		).toBeInTheDocument();
		expect(
			screen.getByTestId('referral-holds-summary-released')
		).toBeInTheDocument();
		expect(
			screen.getByTestId('referral-holds-summary-rejected')
		).toBeInTheDocument();
	});

	it('displays held count with correct styling', () => {
		render(<ReferralHoldsSummaryStrip summary={mockSummary} />);
		const heldCount = screen.getByTestId('referral-holds-summary-count-held');
		expect(heldCount).toHaveTextContent('42');
		expect(heldCount).toHaveClass('text-amber-200');
	});

	it('displays released count with correct styling', () => {
		render(<ReferralHoldsSummaryStrip summary={mockSummary} />);
		const releasedCount = screen.getByTestId(
			'referral-holds-summary-count-released'
		);
		expect(releasedCount).toHaveTextContent('128');
		expect(releasedCount).toHaveClass('text-emerald-200');
	});

	it('displays rejected count with correct styling', () => {
		render(<ReferralHoldsSummaryStrip summary={mockSummary} />);
		const rejectedCount = screen.getByTestId(
			'referral-holds-summary-count-rejected'
		);
		expect(rejectedCount).toHaveTextContent('5');
		expect(rejectedCount).toHaveClass('text-rose-200');
	});

	it('shows loading placeholder when isLoading is true', () => {
		render(<ReferralHoldsSummaryStrip isLoading={true} />);
		const counts = screen.getAllByText('—');
		expect(counts).toHaveLength(3);
	});

	it('shows placeholder when summary is null', () => {
		render(<ReferralHoldsSummaryStrip summary={null} />);
		const counts = screen.getAllByText('—');
		expect(counts).toHaveLength(3);
	});

	it('shows placeholder when summary is undefined', () => {
		render(<ReferralHoldsSummaryStrip summary={undefined} />);
		const counts = screen.getAllByText('—');
		expect(counts).toHaveLength(3);
	});

	it('formats large numbers with comma separators', () => {
		const largeSummary: ReferralHoldsSummary = {
			held: 1234,
			released: 56789,
			rejected: 1000,
		};
		render(<ReferralHoldsSummaryStrip summary={largeSummary} />);
		expect(screen.getByTestId('referral-holds-summary-count-held')).toHaveTextContent('1,234');
		expect(screen.getByTestId('referral-holds-summary-count-released')).toHaveTextContent('56,789');
		expect(screen.getByTestId('referral-holds-summary-count-rejected')).toHaveTextContent('1,000');
	});

	it('handles zero values correctly', () => {
		const zeroSummary: ReferralHoldsSummary = {
			held: 0,
			released: 0,
			rejected: 0,
		};
		render(<ReferralHoldsSummaryStrip summary={zeroSummary} />);
		expect(screen.getByTestId('referral-holds-summary-count-held')).toHaveTextContent('0');
		expect(screen.getByTestId('referral-holds-summary-count-released')).toHaveTextContent('0');
		expect(screen.getByTestId('referral-holds-summary-count-rejected')).toHaveTextContent('0');
	});

	it('renders with accessible aria-label', () => {
		render(<ReferralHoldsSummaryStrip summary={mockSummary} />);
		expect(
			screen.getByLabelText('Referral hold counts')
		).toBeInTheDocument();
	});

	it('displays card labels correctly', () => {
		render(<ReferralHoldsSummaryStrip summary={mockSummary} />);
		expect(screen.getByText('Held')).toBeInTheDocument();
		expect(screen.getByText('Released')).toBeInTheDocument();
		expect(screen.getByText('Rejected')).toBeInTheDocument();
	});

	it('uses grid layout for responsive design', () => {
		render(<ReferralHoldsSummaryStrip summary={mockSummary} />);
		const container = screen.getByTestId('referral-holds-summary');
		expect(container).toHaveClass('grid');
		expect(container).toHaveClass('grid-cols-1');
		expect(container).toHaveClass('sm:grid-cols-3');
	});
});
