import { forwardRef, HTMLInputTypeAttribute } from 'react';
import classNames from 'classnames';
import { ControllerFieldState } from 'react-hook-form';
import { useTranslation } from '../hooks/useTranslation';
import { IconComponentLike } from '../utils/types';

export interface InputProps {
	value?: string;
	type?: HTMLInputTypeAttribute;
	placeholder?: string;
	isDisabled?: boolean;
	className?: string;
	hookState?: ControllerFieldState;
	onChange: (value: string) => void;
	icon?: IconComponentLike;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
	({ isDisabled, value, type, placeholder, icon, onChange, className, hookState }, ref) => {
		const Icon = icon;
		const translate = useTranslation();

		if (type === 'hidden') {
			return (
				<input
					ref={ref}
					type="hidden"
					value={value}
					disabled={isDisabled}
					onChange={(ev) => {
						if (isDisabled) {
							return;
						}

						onChange(ev.target.value);
					}}
				/>
			);
		}

		return (
			<div>
				<div className="w-full relative">
					<input
						disabled={isDisabled}
						ref={ref}
						type={type}
						value={value}
						onChange={(ev) => {
							if (isDisabled) {
								return;
							}

							onChange(ev.target.value);
						}}
						placeholder={placeholder}
						className={classNames(
							'w-full block truncate h-12 border border-hairline-light bg-white text-obsidian font-mono text-base sm:text-sm placeholder:text-gray-400 placeholder:uppercase placeholder:text-xs placeholder:tracking-[0.02em] sm:placeholder:tracking-[0.08em] py-2 px-4 focus:outline-none focus:border-sea-green-500 focus:ring-1 focus:ring-sea-green-500 transition-colors',
							{
								'pr-10': !!icon,
								'text-gray-400 bg-paper cursor-not-allowed': isDisabled,
								'bg-slightly-rose-50 border-slightly-rose-700 text-slightly-rose-900 focus:border-slightly-rose-700 focus:ring-slightly-rose-700':
									hookState && !!hookState.error,
							},
							className
						)}
					/>
					{Icon && (
						<span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
							<Icon className="w-4 h-4 text-gray-400" aria-hidden="true" />
						</span>
					)}
				</div>
				{hookState && hookState.error && (
					<p className="font-mono text-[11px] uppercase tracking-[0.06em] mt-1.5 text-slightly-rose-700">
						{translate(`forms.error.${hookState.error.type}`)}
					</p>
				)}
			</div>
		);
	}
);

Input.displayName = 'Input';
