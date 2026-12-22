import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import KeyHolderSnapshotHistoryPanel from '../KeyHolderSnapshotHistoryPanel';
import { keyHolderSnapshotService, type KeyHolderSnapshot } from '@/services/keyHolderSnapshot.service';

vi.mock('@/services/keyHolderSnapshot.service', () => ({
	keyHolderSnapshotService: {
		getSnapshots: vi.fn(),
		takeSnapshot: vi.fn(),
	},
}));

describe('KeyHolderSnapshotHistoryPanel', () => {
	let queryClient: QueryClient;

	const mockSnapshots: KeyHolderSnapshot[] = [
		{
			snapshot_id: 1,
			ledger_seq: 12345,
			holder_count: 150,
			total_supply: 10000,
			merkle_root: 'abc123def456ghi789jkl012mno345pqr678stu901vwx234yz567',
		},
		{
			snapshot_id: 2,
			ledger_seq: 12340,
			holder_count: 145,
			total_supply: 9800,
			merkle_root: 'xyz789abc123def456ghi789jkl012mno345pqr678stu901vwx',
		},
	];

	beforeEach(() => {
		queryClient = new QueryClient({
			defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
		});
		vi.mocked(keyHolderSnapshotService.getSnapshots).mockResolvedValue({
			snapshots: mockSnapshots,
			hasMore: false,
		});
		vi.mocked(keyHolderSnapshotService.takeSnapshot).mockResolvedValue(
			undefined
		);
		vi.clearAllMocks();
		Object.assign(navigator, {
			clipboard: {
				writeText: vi.fn().mockResolvedValue(undefined),
			},
		});
	});

	const renderPanel = (keyId: string, canTakeSnapshot: boolean) =>
		render(
			<QueryClientProvider client={queryClient}>
				<KeyHolderSnapshotHistoryPanel
					keyId={keyId}
					canTakeSnapshot={canTakeSnapshot}
				/>
			</QueryClientProvider>
		);

	it('renders panel with title and description', async () => {
		renderPanel('key-1', false);
		expect(
			await screen.findByTestId('key-holder-snapshot-history')
		).toBeInTheDocument();
		expect(
			screen.getByRole('heading', { name: /Holder snapshot history/i })
		).toBeInTheDocument();
		expect(
			screen.getByText(/Immutable holder-distribution checkpoints/i)
		).toBeInTheDocument();
	});

	it('displays snapshot table when snapshots are loaded', async () => {
		renderPanel('key-1', false);
		await waitFor(() => {
			expect(keyHolderSnapshotService.getSnapshots).toHaveBeenCalledWith(
				'key-1',
				1,
				20
			);
		});
		expect(await screen.findByText('1')).toBeInTheDocument();
		expect(screen.getByText('12,345')).toBeInTheDocument();
		expect(screen.getByText('150')).toBeInTheDocument();
		expect(screen.getByText('10,000')).toBeInTheDocument();
	});

	it('shows loading state initially', () => {
		vi.mocked(keyHolderSnapshotService.getSnapshots).mockImplementation(
			() => new Promise(() => {}) // Never resolves
		);
		renderPanel('key-1', false);
		expect(
			screen.getByText('Loading snapshot history…')
		).toBeInTheDocument();
	});

	it('shows empty state when no snapshots exist', async () => {
		vi.mocked(keyHolderSnapshotService.getSnapshots).mockResolvedValue({
			snapshots: [],
			hasMore: false,
		});
		renderPanel('key-1', false);
		expect(await screen.findByText('No snapshots yet')).toBeInTheDocument();
		expect(
			screen.getByText(
				/Create the first holder snapshot to establish a verifiable distribution checkpoint/i
			)
		).toBeInTheDocument();
	});

	it('shows error state when loading fails', async () => {
		vi.mocked(keyHolderSnapshotService.getSnapshots).mockRejectedValue(
			new Error('Network error')
		);
		renderPanel('key-1', false);
		expect(
			await screen.findByText(/Could not load snapshot history/i)
		).toBeInTheDocument();
		expect(screen.getByRole('button', { name: /Try again/i })).toBeInTheDocument();
	});

	it('shows Take Snapshot button when canTakeSnapshot is true', async () => {
		renderPanel('key-1', true);
		expect(
			await screen.findByTestId('take-key-snapshot')
		).toBeInTheDocument();
		expect(screen.getByTestId('take-key-snapshot')).toHaveTextContent(
			'Take Snapshot'
		);
	});

	it('hides Take Snapshot button when canTakeSnapshot is false', async () => {
		renderPanel('key-1', false);
		await waitFor(() => {
			expect(keyHolderSnapshotService.getSnapshots).toHaveBeenCalled();
		});
		expect(screen.queryByTestId('take-key-snapshot')).not.toBeInTheDocument();
	});

	it('calls takeSnapshot mutation when button is clicked', async () => {
		renderPanel('key-1', true);
		const button = await screen.findByTestId('take-key-snapshot');
		fireEvent.click(button);
		await waitFor(() => {
			expect(keyHolderSnapshotService.takeSnapshot).toHaveBeenCalledWith(
				'key-1'
			);
		});
	});

	it('shows loading state while taking snapshot', async () => {
		vi.mocked(keyHolderSnapshotService.takeSnapshot).mockImplementation(
			() => new Promise(() => {}) // Never resolves
		);
		renderPanel('key-1', true);
		const button = await screen.findByTestId('take-key-snapshot');
		fireEvent.click(button);
		await waitFor(() => {
			expect(button).toHaveTextContent('Taking snapshot…');
			expect(button).toBeDisabled();
		});
	});

	it('displays truncated Merkle roots', async () => {
		renderPanel('key-1', false);
		await screen.findByText('1');
		expect(screen.getByText(/abc123def4…x234yz567/)).toBeInTheDocument();
		expect(screen.getByText(/xyz789abc1…u901vwx/)).toBeInTheDocument();
	});

	it('copies Merkle root to clipboard when clicked', async () => {
		renderPanel('key-1', false);
		await screen.findByText('1');
		const copyButton = screen.getByLabelText(/Copy Merkle root for snapshot 1/i);
		fireEvent.click(copyButton);
		await waitFor(() => {
			expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
				'abc123def456ghi789jkl012mno345pqr678stu901vwx234yz567'
			);
		});
	});

	it('shows check icon after copying Merkle root', async () => {
		renderPanel('key-1', false);
		await screen.findByText('1');
		const copyButton = screen.getByLabelText(/Copy Merkle root for snapshot 1/i);
		fireEvent.click(copyButton);
		await waitFor(() => {
			expect(copyButton.querySelector('svg')).toBeInTheDocument();
		});
	});

	it('downloads proof JSON when Download Proof is clicked', async () => {
		const createElementSpy = vi.spyOn(document, 'createElement');
		renderPanel('key-1', false);
		await screen.findByText('1');
		const downloadButtons = screen.getAllByRole('button', {
			name: /Download Proof/i,
		});
		fireEvent.click(downloadButtons[0]);
		await waitFor(() => {
			expect(createElementSpy).toHaveBeenCalledWith('a');
		});
	});

	it('disables Download Proof when merkle_root is missing', async () => {
		vi.mocked(keyHolderSnapshotService.getSnapshots).mockResolvedValue({
			snapshots: [
				{
					...mockSnapshots[0],
					merkle_root: '',
				},
			],
			hasMore: false,
		});
		renderPanel('key-1', false);
		await screen.findByText('1');
		const downloadButton = screen.getByRole('button', {
			name: /Download Proof/i,
		});
		expect(downloadButton).toBeDisabled();
	});

	it('refreshes snapshots when Refresh button is clicked', async () => {
		renderPanel('key-1', false);
		await screen.findByText('1');
		vi.mocked(keyHolderSnapshotService.getSnapshots).mockClear();
		fireEvent.click(screen.getByRole('button', { name: /Refresh/i }));
		await waitFor(() => {
			expect(keyHolderSnapshotService.getSnapshots).toHaveBeenCalled();
		});
	});

	it('shows Load more button when hasMore is true', async () => {
		vi.mocked(keyHolderSnapshotService.getSnapshots).mockResolvedValue({
			snapshots: mockSnapshots,
			hasMore: true,
		});
		renderPanel('key-1', false);
		expect(
			await screen.findByTestId('load-more-snapshots')
		).toBeInTheDocument();
		expect(screen.getByTestId('load-more-snapshots')).toHaveTextContent(
			'Load more snapshots'
		);
	});

	it('hides Load more button when hasMore is false', async () => {
		renderPanel('key-1', false);
		await screen.findByText('1');
		expect(
			screen.queryByTestId('load-more-snapshots')
		).not.toBeInTheDocument();
	});

	it('formats large numbers with commas', async () => {
		vi.mocked(keyHolderSnapshotService.getSnapshots).mockResolvedValue({
			snapshots: [
				{
					snapshot_id: 1,
					ledger_seq: 1234567,
					holder_count: 12345,
					total_supply: 9876543,
					merkle_root: 'abc123',
				},
			],
			hasMore: false,
		});
		renderPanel('key-1', false);
		await screen.findByText('1');
		expect(screen.getByText('1,234,567')).toBeInTheDocument();
		expect(screen.getByText('12,345')).toBeInTheDocument();
		expect(screen.getByText('9,876,543')).toBeInTheDocument();
	});
});
