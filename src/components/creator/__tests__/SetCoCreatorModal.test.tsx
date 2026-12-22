import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import SetCoCreatorModal from '../SetCoCreatorModal';
import * as useCreatorsModule from '@/hooks/useCreators';

vi.mock('@/hooks/useCreators', () => ({
	useSetCoCreator: vi.fn(),
}));

describe('SetCoCreatorModal', () => {
	let mockMutateAsync: ReturnType<typeof vi.fn>;
	let mockUseSetCoCreator: ReturnType<typeof vi.fn>;

	beforeEach(() => {
		mockMutateAsync = vi.fn();
		mockUseSetCoCreator = vi.fn(() => ({
			mutateAsync: mockMutateAsync,
			isPending: false,
		}));
		vi.mocked(useCreatorsModule.useSetCoCreator).mockImplementation(
			mockUseSetCoCreator
		);
	});

	it('renders when open is true', () => {
		render(
			<SetCoCreatorModal
				courseId="course-1"
				open={true}
				onOpenChange={vi.fn()}
			/>
		);
		expect(screen.getByTestId('set-cocreator-modal')).toBeInTheDocument();
		expect(
			screen.getByRole('heading', { name: /Configure Co-Creator Split/i })
		).toBeInTheDocument();
	});

	it('does not render when open is false', () => {
		render(
			<SetCoCreatorModal
				courseId="course-1"
				open={false}
				onOpenChange={vi.fn()}
			/>
		);
		expect(
			screen.queryByTestId('set-cocreator-modal')
		).not.toBeInTheDocument();
	});

	it('pre-fills initial values when provided', () => {
		render(
			<SetCoCreatorModal
				courseId="course-1"
				open={true}
				onOpenChange={vi.fn()}
				initialAddress="GABC123456789"
				initialSplitBps={2500}
			/>
		);
		expect(screen.getByTestId('cocreator-address-input')).toHaveValue(
			'GABC123456789'
		);
		expect(screen.getByTestId('cocreator-bps-input')).toHaveValue(2500);
	});

	it('shows validation error when address is empty', async () => {
		render(
			<SetCoCreatorModal
				courseId="course-1"
				open={true}
				onOpenChange={vi.fn()}
			/>
		);
		fireEvent.click(screen.getByTestId('submit-cocreator-button'));
		expect(
			await screen.findByTestId('cocreator-address-error')
		).toHaveTextContent('Co-creator Stellar address is required');
	});

	it('shows validation error when address is invalid', async () => {
		render(
			<SetCoCreatorModal
				courseId="course-1"
				open={true}
				onOpenChange={vi.fn()}
			/>
		);
		fireEvent.change(screen.getByTestId('cocreator-address-input'), {
			target: { value: 'invalid-address' },
		});
		fireEvent.click(screen.getByTestId('submit-cocreator-button'));
		expect(
			await screen.findByTestId('cocreator-address-error')
		).toHaveTextContent(/Invalid Stellar address/i);
	});

	it('shows validation error when bps is empty', async () => {
		render(
			<SetCoCreatorModal
				courseId="course-1"
				open={true}
				onOpenChange={vi.fn()}
			/>
		);
		fireEvent.change(screen.getByTestId('cocreator-address-input'), {
			target: {
				value: 'GABC123456789012345678901234567890123456789012345678',
			},
		});
		fireEvent.click(screen.getByTestId('submit-cocreator-button'));
		expect(await screen.findByTestId('cocreator-bps-error')).toHaveTextContent(
			'Split percentage (bps) is required'
		);
	});

	it('shows validation error when bps is out of range', async () => {
		render(
			<SetCoCreatorModal
				courseId="course-1"
				open={true}
				onOpenChange={vi.fn()}
			/>
		);
		fireEvent.change(screen.getByTestId('cocreator-address-input'), {
			target: {
				value: 'GABC123456789012345678901234567890123456789012345678',
			},
		});
		fireEvent.change(screen.getByTestId('cocreator-bps-input'), {
			target: { value: '10001' },
		});
		fireEvent.click(screen.getByTestId('submit-cocreator-button'));
		expect(await screen.findByTestId('cocreator-bps-error')).toHaveTextContent(
			/Split basis points must be an integer between 1 and 10000/i
		);
	});

	it('submits valid data and closes modal on success', async () => {
		const onOpenChange = vi.fn();
		mockMutateAsync.mockResolvedValue(undefined);
		render(
			<SetCoCreatorModal
				courseId="course-1"
				open={true}
				onOpenChange={onOpenChange}
			/>
		);
		const validAddress =
			'GABC123456789012345678901234567890123456789012345678';
		fireEvent.change(screen.getByTestId('cocreator-address-input'), {
			target: { value: validAddress },
		});
		fireEvent.change(screen.getByTestId('cocreator-bps-input'), {
			target: { value: '2500' },
		});
		fireEvent.click(screen.getByTestId('submit-cocreator-button'));

		await waitFor(() => {
			expect(mockMutateAsync).toHaveBeenCalledWith({
				address: validAddress,
				splitBps: 2500,
			});
			expect(onOpenChange).toHaveBeenCalledWith(false);
		});
	});

	it('trims whitespace from address before validation', async () => {
		const onOpenChange = vi.fn();
		mockMutateAsync.mockResolvedValue(undefined);
		render(
			<SetCoCreatorModal
				courseId="course-1"
				open={true}
				onOpenChange={onOpenChange}
			/>
		);
		const validAddress =
			'GABC123456789012345678901234567890123456789012345678';
		fireEvent.change(screen.getByTestId('cocreator-address-input'), {
			target: { value: `  ${validAddress}  ` },
		});
		fireEvent.change(screen.getByTestId('cocreator-bps-input'), {
			target: { value: '2500' },
		});
		fireEvent.click(screen.getByTestId('submit-cocreator-button'));

		await waitFor(() => {
			expect(mockMutateAsync).toHaveBeenCalledWith({
				address: validAddress,
				splitBps: 2500,
			});
		});
	});

	it('shows loading state while mutation is pending', () => {
		mockUseSetCoCreator.mockReturnValue({
			mutateAsync: mockMutateAsync,
			isPending: true,
		});
		render(
			<SetCoCreatorModal
				courseId="course-1"
				open={true}
				onOpenChange={vi.fn()}
			/>
		);
		const submitButton = screen.getByTestId('submit-cocreator-button');
		expect(submitButton).toBeDisabled();
		expect(submitButton).toHaveTextContent('Saving…');
	});

	it('closes modal when cancel button is clicked', () => {
		const onOpenChange = vi.fn();
		render(
			<SetCoCreatorModal
				courseId="course-1"
				open={true}
				onOpenChange={onOpenChange}
			/>
		);
		fireEvent.click(screen.getByRole('button', { name: /cancel/i }));
		expect(onOpenChange).toHaveBeenCalledWith(false);
	});

	it('does not close modal on mutation error', async () => {
		const onOpenChange = vi.fn();
		mockMutateAsync.mockRejectedValue(new Error('Network error'));
		render(
			<SetCoCreatorModal
				courseId="course-1"
				open={true}
				onOpenChange={onOpenChange}
			/>
		);
		const validAddress =
			'GABC123456789012345678901234567890123456789012345678';
		fireEvent.change(screen.getByTestId('cocreator-address-input'), {
			target: { value: validAddress },
		});
		fireEvent.change(screen.getByTestId('cocreator-bps-input'), {
			target: { value: '2500' },
		});
		fireEvent.click(screen.getByTestId('submit-cocreator-button'));

		await waitFor(() => {
			expect(mockMutateAsync).toHaveBeenCalled();
		});
		expect(onOpenChange).not.toHaveBeenCalled();
	});
});
