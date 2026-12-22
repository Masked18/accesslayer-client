import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CreatorEarningsChart } from '../CreatorEarningsChart';
import type { DailyEarningsPoint } from '@/types/creatorEarnings';
import * as useReducedMotionModule from '@/hooks/useReducedMotion';

vi.mock('@/hooks/useReducedMotion', () => ({
	useReducedMotion: vi.fn(),
}));

describe('CreatorEarningsChart', () => {
	beforeEach(() => {
		vi.mocked(useReducedMotionModule.useReducedMotion).mockReturnValue(false);
	});

	const mockPoints: DailyEarningsPoint[] = [
		{ date: '2024-01-01', totalXlm: 10.5 },
		{ date: '2024-01-02', totalXlm: 15.25 },
		{ date: '2024-01-03', totalXlm: 8.75 },
		{ date: '2024-01-04', totalXlm: 20.0 },
		{ date: '2024-01-05', totalXlm: 12.5 },
	];

	it('renders chart section with title and description', () => {
		render(<CreatorEarningsChart points={mockPoints} />);
		expect(screen.getByTestId('earnings-chart-section')).toBeInTheDocument();
		expect(
			screen.getByRole('heading', { name: /Combined earnings/i })
		).toBeInTheDocument();
		expect(
			screen.getByText(/Daily total across royalties, tips, subscriptions/i)
		).toBeInTheDocument();
	});

	it('displays chart when points are provided', () => {
		render(<CreatorEarningsChart points={mockPoints} />);
		expect(screen.getByTestId('earnings-chart')).toBeInTheDocument();
		expect(
			screen.queryByTestId('earnings-chart-skeleton')
		).not.toBeInTheDocument();
		expect(
			screen.queryByTestId('earnings-chart-empty')
		).not.toBeInTheDocument();
	});

	it('shows loading skeleton when isLoading is true', () => {
		render(<CreatorEarningsChart isLoading={true} />);
		expect(screen.getByTestId('earnings-chart-skeleton')).toBeInTheDocument();
		expect(
			screen.queryByTestId('earnings-chart')
		).not.toBeInTheDocument();
	});

	it('shows empty state when points array is empty', () => {
		render(<CreatorEarningsChart points={[]} />);
		expect(screen.getByTestId('earnings-chart-empty')).toBeInTheDocument();
		expect(
			screen.getByText('No earnings recorded in the last 30 days')
		).toBeInTheDocument();
		expect(
			screen.queryByTestId('earnings-chart')
		).not.toBeInTheDocument();
	});

	it('shows empty state when points is undefined', () => {
		render(<CreatorEarningsChart />);
		expect(screen.getByTestId('earnings-chart-empty')).toBeInTheDocument();
	});

	it('applies custom className when provided', () => {
		render(
			<CreatorEarningsChart points={mockPoints} className="custom-class" />
		);
		const section = screen.getByTestId('earnings-chart-section');
		expect(section).toHaveClass('custom-class');
	});

	it('loading skeleton has correct accessibility attributes', () => {
		render(<CreatorEarningsChart isLoading={true} />);
		const skeleton = screen.getByTestId('earnings-chart-skeleton');
		expect(skeleton).toHaveAttribute('role', 'status');
		expect(skeleton).toHaveAttribute('aria-label', 'Loading earnings chart');
	});

	it('respects reduced motion preference', () => {
		vi.mocked(useReducedMotionModule.useReducedMotion).mockReturnValue(true);
		render(<CreatorEarningsChart points={mockPoints} />);
		// Chart should still render
		expect(screen.getByTestId('earnings-chart')).toBeInTheDocument();
	});

	it('handles single data point', () => {
		const singlePoint: DailyEarningsPoint[] = [
			{ date: '2024-01-01', totalXlm: 10.5 },
		];
		render(<CreatorEarningsChart points={singlePoint} />);
		expect(screen.getByTestId('earnings-chart')).toBeInTheDocument();
	});

	it('handles zero earnings data points', () => {
		const zeroPoints: DailyEarningsPoint[] = [
			{ date: '2024-01-01', totalXlm: 0 },
			{ date: '2024-01-02', totalXlm: 0 },
		];
		render(<CreatorEarningsChart points={zeroPoints} />);
		expect(screen.getByTestId('earnings-chart')).toBeInTheDocument();
	});

	it('handles large earnings values', () => {
		const largePoints: DailyEarningsPoint[] = [
			{ date: '2024-01-01', totalXlm: 10000.5 },
			{ date: '2024-01-02', totalXlm: 15000.25 },
		];
		render(<CreatorEarningsChart points={largePoints} />);
		expect(screen.getByTestId('earnings-chart')).toBeInTheDocument();
	});

	it('renders chart with proper styling classes', () => {
		render(<CreatorEarningsChart points={mockPoints} />);
		const section = screen.getByTestId('earnings-chart-section');
		expect(section).toHaveClass('rounded-[2rem]');
		expect(section).toHaveClass('border');
		expect(section).toHaveClass('border-white/10');
	});
});
