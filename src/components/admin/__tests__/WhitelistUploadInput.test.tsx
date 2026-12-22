import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { WhitelistUploadInput } from '../WhitelistUploadInput';

describe('WhitelistUploadInput', () => {
	it('renders textarea with label and placeholder', () => {
		const onChange = vi.fn();
		render(<WhitelistUploadInput value="" onChange={onChange} />);
		expect(screen.getByTestId('whitelist-upload')).toBeInTheDocument();
		expect(screen.getByLabelText(/Whitelist addresses/i)).toBeInTheDocument();
		expect(screen.getByTestId('whitelist-input')).toHaveAttribute(
			'placeholder',
			expect.stringContaining('GABC')
		);
	});

	it('displays initial value in textarea', () => {
		const onChange = vi.fn();
		render(
			<WhitelistUploadInput
				value="GABC123456789012345678901234567890123456789012345678"
				onChange={onChange}
			/>
		);
		expect(screen.getByTestId('whitelist-input')).toHaveValue(
			'GABC123456789012345678901234567890123456789012345678'
		);
	});

	it('calls onChange when textarea value changes', () => {
		const onChange = vi.fn();
		render(<WhitelistUploadInput value="" onChange={onChange} />);
		fireEvent.change(screen.getByTestId('whitelist-input'), {
			target: { value: 'GABC123' },
		});
		expect(onChange).toHaveBeenCalledWith('GABC123');
	});

	it('shows placeholder text when input is empty', () => {
		const onChange = vi.fn();
		render(<WhitelistUploadInput value="" onChange={onChange} />);
		expect(screen.getByTestId('whitelist-parsed-count')).toHaveTextContent(
			'Paste one wallet address per line. Leave empty to skip the whitelist.'
		);
	});

	it('displays parsed address count for valid addresses', () => {
		const onChange = vi.fn();
		const validAddresses = `GABC123456789012345678901234567890123456789012345678
GDEF456789012345678901234567890123456789012345678901
GHIJ789012345678901234567890123456789012345678901234`;
		render(<WhitelistUploadInput value={validAddresses} onChange={onChange} />);
		expect(screen.getByTestId('whitelist-parsed-count')).toHaveTextContent(
			'3 addresses recognised'
		);
	});

	it('uses singular form for single address', () => {
		const onChange = vi.fn();
		render(
			<WhitelistUploadInput
				value="GABC123456789012345678901234567890123456789012345678"
				onChange={onChange}
			/>
		);
		expect(screen.getByTestId('whitelist-parsed-count')).toHaveTextContent(
			'1 address recognised'
		);
	});

	it('displays invalid entries alert', () => {
		const onChange = vi.fn();
		const mixedAddresses = `GABC123456789012345678901234567890123456789012345678
invalid-address
another-invalid`;
		render(<WhitelistUploadInput value={mixedAddresses} onChange={onChange} />);
		expect(
			screen.getByTestId('whitelist-invalid-entries')
		).toBeInTheDocument();
		expect(screen.getByTestId('whitelist-invalid-entries')).toHaveTextContent(
			/2 entries are not a valid wallet address/i
		);
	});

	it('shows first 3 invalid entries with ellipsis for more', () => {
		const onChange = vi.fn();
		const manyInvalid = `GABC123456789012345678901234567890123456789012345678
invalid1
invalid2
invalid3
invalid4`;
		render(<WhitelistUploadInput value={manyInvalid} onChange={onChange} />);
		const invalidAlert = screen.getByTestId('whitelist-invalid-entries');
		expect(invalidAlert).toHaveTextContent('invalid1');
		expect(invalidAlert).toHaveTextContent('invalid2');
		expect(invalidAlert).toHaveTextContent('invalid3');
		expect(invalidAlert).toHaveTextContent('…');
	});

	it('displays duplicate entries warning', () => {
		const onChange = vi.fn();
		const duplicateAddresses = `GABC123456789012345678901234567890123456789012345678
GABC123456789012345678901234567890123456789012345678
GDEF456789012345678901234567890123456789012345678901`;
		render(
			<WhitelistUploadInput value={duplicateAddresses} onChange={onChange} />
		);
		expect(
			screen.getByTestId('whitelist-duplicate-entries')
		).toBeInTheDocument();
		expect(
			screen.getByTestId('whitelist-duplicate-entries')
		).toHaveTextContent(/1 duplicate address ignored/i);
	});

	it('uses plural form for multiple duplicates', () => {
		const onChange = vi.fn();
		const duplicateAddresses = `GABC123456789012345678901234567890123456789012345678
GABC123456789012345678901234567890123456789012345678
GDEF456789012345678901234567890123456789012345678901
GDEF456789012345678901234567890123456789012345678901`;
		render(
			<WhitelistUploadInput value={duplicateAddresses} onChange={onChange} />
		);
		expect(
			screen.getByTestId('whitelist-duplicate-entries')
		).toHaveTextContent(/2 duplicate addresses ignored/i);
	});

	it('displays custom error message when provided', () => {
		const onChange = vi.fn();
		render(
			<WhitelistUploadInput
				value=""
				onChange={onChange}
				error="Custom error message"
			/>
		);
		expect(screen.getByTestId('whitelist-error')).toBeInTheDocument();
		expect(screen.getByTestId('whitelist-error')).toHaveTextContent(
			'Custom error message'
		);
	});

	it('disables textarea when disabled prop is true', () => {
		const onChange = vi.fn();
		render(
			<WhitelistUploadInput value="" onChange={onChange} disabled={true} />
		);
		expect(screen.getByTestId('whitelist-input')).toBeDisabled();
	});

	it('sets aria-invalid when error is present', () => {
		const onChange = vi.fn();
		render(
			<WhitelistUploadInput
				value=""
				onChange={onChange}
				error="Error message"
			/>
		);
		expect(screen.getByTestId('whitelist-input')).toHaveAttribute(
			'aria-invalid',
			'true'
		);
	});

	it('links textarea to description with aria-describedby', () => {
		const onChange = vi.fn();
		render(<WhitelistUploadInput value="" onChange={onChange} />);
		expect(screen.getByTestId('whitelist-input')).toHaveAttribute(
			'aria-describedby',
			'key-factory-whitelist-summary'
		);
	});

	it('applies custom className when provided', () => {
		const onChange = vi.fn();
		render(
			<WhitelistUploadInput
				value=""
				onChange={onChange}
				className="custom-class"
			/>
		);
		expect(screen.getByTestId('whitelist-upload')).toHaveClass('custom-class');
	});

	it('handles empty lines correctly', () => {
		const onChange = vi.fn();
		const addressesWithEmptyLines = `GABC123456789012345678901234567890123456789012345678

GDEF456789012345678901234567890123456789012345678901

`;
		render(
			<WhitelistUploadInput
				value={addressesWithEmptyLines}
				onChange={onChange}
			/>
		);
		expect(screen.getByTestId('whitelist-parsed-count')).toHaveTextContent(
			'2 addresses recognised'
		);
	});

	it('invalid entries alert has correct role', () => {
		const onChange = vi.fn();
		render(
			<WhitelistUploadInput
				value="invalid-address"
				onChange={onChange}
			/>
		);
		expect(screen.getByTestId('whitelist-invalid-entries')).toHaveAttribute(
			'role',
			'alert'
		);
	});

	it('duplicate entries has status role', () => {
		const onChange = vi.fn();
		const duplicates = `GABC123456789012345678901234567890123456789012345678
GABC123456789012345678901234567890123456789012345678`;
		render(<WhitelistUploadInput value={duplicates} onChange={onChange} />);
		expect(screen.getByTestId('whitelist-duplicate-entries')).toHaveAttribute(
			'role',
			'status'
		);
	});

	it('recognizes Ethereum addresses starting with 0x', () => {
		const onChange = vi.fn();
		render(
			<WhitelistUploadInput
				value="0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb"
				onChange={onChange}
			/>
		);
		expect(screen.getByTestId('whitelist-parsed-count')).toHaveTextContent(
			'1 address recognised'
		);
	});

	it('handles mixed Stellar and Ethereum addresses', () => {
		const onChange = vi.fn();
		const mixed = `GABC123456789012345678901234567890123456789012345678
0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb
GDEF456789012345678901234567890123456789012345678901`;
		render(<WhitelistUploadInput value={mixed} onChange={onChange} />);
		expect(screen.getByTestId('whitelist-parsed-count')).toHaveTextContent(
			'3 addresses recognised'
		);
	});
});
