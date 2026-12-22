import classNames from 'classnames';
import { forwardRef } from 'react';
import { ControllerFieldState } from 'react-hook-form';

export interface CheckboxProps {
	id: string;
	title: string;
	value?: boolean;
	isRequired?: boolean;
	isDisabled?: boolean;
	hookState?: ControllerFieldState;
	onChange: (value: boolean) => void;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
	({ id, title, value, onChange, hookState, isRequired, isDisabled }, ref) => {
		return (
			<label className="flex items-start gap-3 py-1.5 mb-1.5 cursor-pointer" htmlFor={id}>
				<input
					ref={ref}
					checked={value}
					onChange={() => onChange(!value)}
					type="checkbox"
					name={id}
					id={id}
					className={classNames(
						'form-checkbox cursor-pointer shrink-0 mt-0.5 h-5 w-5 border border-obsidian text-sea-green-500 focus:ring-sea-green-500 disabled:bg-sea-green-300 disabled:hover:bg-sea-green-300 disabled:cursor-not-allowed',
						{
							'border-slightly-rose-700': hookState && !!hookState.error,
						}
					)}
					disabled={isDisabled}
					aria-disabled={isDisabled}
					required={!!isRequired}
					aria-required={!!isRequired}
				/>
				<span className="text-sm text-obsidian font-normal">
					{title}
					{!!isRequired && <span className="text-xs align-top uppercase text-slightly-rose-700 ml-1">*</span>}
				</span>
			</label>
		);
	}
);

Checkbox.displayName = 'Checkbox';
