import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import TipLeaderboard, { type TipLeaderboardEntry } from '../TipLeaderboard';

describe('TipLeaderboard', () => {
	const mockEntries: TipLeaderboardEntry[] = [
		{
			rank: 1,
			wallet: 'GABC123456789012345678901234567890123456789012345678',
			totalTipped: 1000.5,
			isAnonymous: false,
		},
		{
			rank: 2,
			wallet: 'GDEF456789012345678901234567890123456789012345678901',
			totalTipped: 750.25,
			isAnonymous: false,
		},
		{
			rank: 3,
			wallet: 'GHIJ789012345678901234567890123456789012345678901234',
			totalTipped: 500.0,
			isAnonymous: true,
		},
		{
			rank: 4,
			wallet: 'GKLM012345678901234567890123456789012345678901234567',
			totalTipped: 250.75,
			isAnonymous: false,
		},
	];

	it('renders leaderboard with title and entries', () => {
		render(<TipLeaderboard entries={mockEntries} />);
		expect(screen.getByRole('heading', { name: 'Top Tippers' })).toBeInTheDocument();
		expect(screen.getAllByRole('listitem')).toHaveLength(4);
	});

	it('displays medal emojis for top 3 ranks', () => {
		render(<TipLeaderboard entries={mockEntries} />);
		expect(screen.getByText('🥇')).toBeInTheDocument();
		expect(screen.getByText('🥈')).toBeInTheDocument();
		expect(screen.getByText('🥉')).toBeInTheDocument();
		expect(screen.getByText('4')).toBeInTheDocument();
	});

	it('truncates long wallet addresses', () => {
		render(<TipLeaderboard entries={mockEntries} />);
		// Wallet should be truncated to format: first6...last4
		expect(screen.getByText(/GABC12…5678/)).toBeInTheDocument();
		expect(screen.getByText(/GDEF45…8901/)).toBeInTheDocument();
	});

	it('displays anonymous for anonymous entries', () => {
		render(<TipLeaderboard entries={mockEntries} />);
		expect(screen.getByText('Anonymous')).toBeInTheDocument();
	});

	it('formats tip amounts correctly', () => {
		render(<TipLeaderboard entries={mockEntries} />);
		expect(screen.getByText('1,000.5 XLM')).toBeInTheDocument();
		expect(screen.getByText('750.25 XLM')).toBeInTheDocument();
		expect(screen.getByText('500 XLM')).toBeInTheDocument();
		expect(screen.getByText('250.75 XLM')).toBeInTheDocument();
	});

	it('renders nothing when entries array is empty', () => {
		const { container } = render(<TipLeaderboard entries={[]} />);
		expect(container).toBeEmptyDOMElement();
	});

	it('applies italic styling to anonymous entries', () => {
		render(<TipLeaderboard entries={mockEntries} />);
		const anonymousText = screen.getByText('Anonymous');
		expect(anonymousText).toHaveClass('italic');
		expect(anonymousText).toHaveClass('text-white/40');
	});

	it('provides title attribute for non-anonymous wallets', () => {
		render(<TipLeaderboard entries={mockEntries} />);
		const listItems = screen.getAllByRole('listitem');
		// First entry (non-anonymous) should have title
		const firstWallet = listItems[0].querySelector('[title]');
		expect(firstWallet).toHaveAttribute(
			'title',
			'GABC123456789012345678901234567890123456789012345678'
		);
	});

	it('does not add title attribute for anonymous entries', () => {
		render(<TipLeaderboard entries={mockEntries} />);
		const anonymousText = screen.getByText('Anonymous');
		expect(anonymousText).not.toHaveAttribute('title');
	});

	it('renders with custom className', () => {
		const { container } = render(
			<TipLeaderboard entries={mockEntries} className="custom-class" />
		);
		const section = container.querySelector('section');
		expect(section).toHaveClass('custom-class');
	});

	it('renders accessible list structure', () => {
		render(<TipLeaderboard entries={mockEntries} />);
		const list = screen.getByRole('list', { name: 'Top tippers leaderboard' });
		expect(list).toBeInTheDocument();
	});

	it('handles single entry correctly', () => {
		render(<TipLeaderboard entries={[mockEntries[0]]} />);
		expect(screen.getByText('🥇')).toBeInTheDocument();
		expect(screen.getByText('1,000.5 XLM')).toBeInTheDocument();
	});

	it('handles wallets shorter than 12 characters without truncation', () => {
		const shortEntry: TipLeaderboardEntry = {
			rank: 1,
			wallet: 'GABC123',
			totalTipped: 100,
			isAnonymous: false,
		};
		render(<TipLeaderboard entries={[shortEntry]} />);
		expect(screen.getByText('GABC123')).toBeInTheDocument();
	});
});
