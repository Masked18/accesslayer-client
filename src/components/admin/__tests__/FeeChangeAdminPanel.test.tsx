import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import FeeChangeAdminPanel from '../FeeChangeAdminPanel';
import * as useFeeChangeModule from '@/hooks/useFeeChange';

vi.mock('@/hooks/useFeeChange', () => ({
	useFeeChangeStore: vi.fn(),
	FEE_BOUNDS: undefined,
}));

vi.mock('@/constants/fees', () => ({
	FEE_BOUNDS: {
		MIN_FEE_BPS: 0,
		MAX_FEE_BPS: 10000,
		DEFAULT_FEE_BPS: 500,
	},
}));

describe('FeeChangeAdminPanel', () => {
	let mockQueue: ReturnType<typeof vi.fn>;
	let mockCancel: ReturnType<typeof vi.fn>;
	let mockExecute: ReturnType<typeof vi.fn>;

	beforeEach(() => {
		mockQueue = vi.fn();
		mockCancel = vi.fn();
		mockExecute = vi.fn();
		vi.mocked(useFeeChangeModule.useFeeChangeStore).mockImplementation(
			(selector: (store: { state: unknown; queue: unknown; cancel: unknown; execute: unknown }) => unknown) => {
				const store = {
					state: {
						currentFeeBps: 500,
						status: 'idle' as const,
						queuedFeeBps: null,
						eta: null,
					},
					queue: mockQueue,
					cancel: mockCancel,
					execute: mockExecute,
				};
				return selector(store);
			}
		);
	});

	it('renders panel with title and current fee', () => {
		render(<FeeChangeAdminPanel />);
		expect(screen.getByTestId('fee-change-admin-panel')).toBeInTheDocument();
		expect(
			screen.getByRole('heading', { name: /Fee changes/i })
		).toBeInTheDocument();
		expect(screen.getByText(/Current fee: 5.00%/i)).toBeInTheDocument();
		expect(screen.getByText(/Status: idle/i)).toBeInTheDocument();
	});

	it('shows fee input and ETA input when status is idle', () => {
		render(<FeeChangeAdminPanel />);
		expect(screen.getByTestId('fee-change-bps')).toBeInTheDocument();
		expect(screen.getByTestId('fee-change-eta-input')).toBeInTheDocument();
		expect(screen.getByTestId('fee-change-queue')).toBeInTheDocument();
	});

	it('pre-fills fee input with default value', () => {
		render(<FeeChangeAdminPanel />);
		expect(screen.getByTestId('fee-change-bps')).toHaveValue(500);
	});

	it('allows changing fee bps value', () => {
		render(<FeeChangeAdminPanel />);
		const input = screen.getByTestId('fee-change-bps');
		fireEvent.change(input, { target: { value: '750' } });
		expect(input).toHaveValue(750);
	});

	it('allows changing ETA value', () => {
		render(<FeeChangeAdminPanel />);
		const input = screen.getByTestId('fee-change-eta-input');
		fireEvent.change(input, { target: { value: '2024-12-31T12:00' } });
		expect(input).toHaveValue('2024-12-31T12:00');
	});

	it('calls queue function when Queue button is clicked', () => {
		render(<FeeChangeAdminPanel />);
		const feeInput = screen.getByTestId('fee-change-bps');
		const etaInput = screen.getByTestId('fee-change-eta-input');

		fireEvent.change(feeInput, { target: { value: '750' } });
		fireEvent.change(etaInput, { target: { value: '2024-12-31T12:00' } });
		fireEvent.click(screen.getByTestId('fee-change-queue'));

		expect(mockQueue).toHaveBeenCalledWith({
			queuedFeeBps: 750,
			eta: expect.stringMatching(/2024-12-31T12:00/),
		});
	});

	it('displays pending status with queued fee details', () => {
		vi.mocked(useFeeChangeModule.useFeeChangeStore).mockImplementation(
			(selector) => {
				const store = {
					state: {
						currentFeeBps: 500,
						status: 'pending' as const,
						queuedFeeBps: 750,
						eta: '2024-12-31T12:00:00Z',
					},
					queue: mockQueue,
					cancel: mockCancel,
					execute: mockExecute,
				};
				return selector(store);
			}
		);
		render(<FeeChangeAdminPanel />);
		expect(screen.getByTestId('admin-fee-queued')).toBeInTheDocument();
		expect(screen.getByTestId('admin-fee-queued')).toHaveTextContent(/7.50%/i);
	});

	it('shows Cancel and Execute buttons when status is pending', () => {
		vi.mocked(useFeeChangeModule.useFeeChangeStore).mockImplementation(
			(selector) => {
				const store = {
					state: {
						currentFeeBps: 500,
						status: 'pending' as const,
						queuedFeeBps: 750,
						eta: '2024-12-31T12:00:00Z',
					},
					queue: mockQueue,
					cancel: mockCancel,
					execute: mockExecute,
				};
				return selector(store);
			}
		);
		render(<FeeChangeAdminPanel />);
		expect(screen.getByTestId('fee-change-cancel')).toBeInTheDocument();
		expect(screen.getByTestId('fee-change-execute')).toBeInTheDocument();
	});

	it('hides input form when status is pending', () => {
		vi.mocked(useFeeChangeModule.useFeeChangeStore).mockImplementation(
			(selector) => {
				const store = {
					state: {
						currentFeeBps: 500,
						status: 'pending' as const,
						queuedFeeBps: 750,
						eta: '2024-12-31T12:00:00Z',
					},
					queue: mockQueue,
					cancel: mockCancel,
					execute: mockExecute,
				};
				return selector(store);
			}
		);
		render(<FeeChangeAdminPanel />);
		expect(screen.queryByTestId('fee-change-bps')).not.toBeInTheDocument();
		expect(
			screen.queryByTestId('fee-change-eta-input')
		).not.toBeInTheDocument();
		expect(screen.queryByTestId('fee-change-queue')).not.toBeInTheDocument();
	});

	it('calls cancel function when Cancel button is clicked', () => {
		vi.mocked(useFeeChangeModule.useFeeChangeStore).mockImplementation(
			(selector) => {
				const store = {
					state: {
						currentFeeBps: 500,
						status: 'pending' as const,
						queuedFeeBps: 750,
						eta: '2024-12-31T12:00:00Z',
					},
					queue: mockQueue,
					cancel: mockCancel,
					execute: mockExecute,
				};
				return selector(store);
			}
		);
		render(<FeeChangeAdminPanel />);
		fireEvent.click(screen.getByTestId('fee-change-cancel'));
		expect(mockCancel).toHaveBeenCalled();
	});

	it('calls execute function when Execute button is clicked', () => {
		vi.mocked(useFeeChangeModule.useFeeChangeStore).mockImplementation(
			(selector) => {
				const store = {
					state: {
						currentFeeBps: 500,
						status: 'pending' as const,
						queuedFeeBps: 750,
						eta: '2024-12-31T12:00:00Z',
					},
					queue: mockQueue,
					cancel: mockCancel,
					execute: mockExecute,
				};
				return selector(store);
			}
		);
		render(<FeeChangeAdminPanel />);
		fireEvent.click(screen.getByTestId('fee-change-execute'));
		expect(mockExecute).toHaveBeenCalled();
	});

	it('displays error message when queue throws', () => {
		mockQueue.mockImplementation(() => {
			throw new Error('Invalid fee value');
		});
		render(<FeeChangeAdminPanel />);
		fireEvent.click(screen.getByTestId('fee-change-queue'));
		expect(screen.getByRole('alert')).toHaveTextContent('Invalid fee value');
	});

	it('respects fee bounds for input validation', () => {
		render(<FeeChangeAdminPanel />);
		const input = screen.getByTestId('fee-change-bps');
		expect(input).toHaveAttribute('min', '0');
		expect(input).toHaveAttribute('max', '10000');
	});

	it('displays formatted ETA date in pending state', () => {
		vi.mocked(useFeeChangeModule.useFeeChangeStore).mockImplementation(
			(selector) => {
				const store = {
					state: {
						currentFeeBps: 500,
						status: 'pending' as const,
						queuedFeeBps: 750,
						eta: '2024-12-31T12:00:00Z',
					},
					queue: mockQueue,
					cancel: mockCancel,
					execute: mockExecute,
				};
				return selector(store);
			}
		);
		render(<FeeChangeAdminPanel />);
		const queuedInfo = screen.getByTestId('admin-fee-queued');
		// Date formatting is locale-dependent, just verify it contains the date
		expect(queuedInfo.textContent).toMatch(/12\/31\/2024|31\/12\/2024/);
	});

	it('handles missing eta gracefully in pending state', () => {
		vi.mocked(useFeeChangeModule.useFeeChangeStore).mockImplementation(
			(selector) => {
				const store = {
					state: {
						currentFeeBps: 500,
						status: 'pending' as const,
						queuedFeeBps: 750,
						eta: null,
					},
					queue: mockQueue,
					cancel: mockCancel,
					execute: mockExecute,
				};
				return selector(store);
			}
		);
		render(<FeeChangeAdminPanel />);
		expect(screen.getByTestId('admin-fee-queued')).toHaveTextContent(
			/an unset time/i
		);
	});

	it('clears error when new queue attempt is made', () => {
		mockQueue.mockImplementationOnce(() => {
			throw new Error('First error');
		});
		render(<FeeChangeAdminPanel />);
		fireEvent.click(screen.getByTestId('fee-change-queue'));
		expect(screen.getByRole('alert')).toHaveTextContent('First error');

		mockQueue.mockImplementation(() => {
			// Success
		});
		fireEvent.click(screen.getByTestId('fee-change-queue'));
		expect(screen.queryByRole('alert')).not.toBeInTheDocument();
	});
});
