import classNames from 'classnames';
import { ComponentProps, forwardRef, ReactElement } from 'react';
import { ControllerFieldState } from 'react-hook-form';
import { useTranslation } from '../hooks/useTranslation';

export interface TextareaProps {
	value?: string;
	rows?: number;
	placeholder?: string;
	className?: string;
	hookState?: ControllerFieldState;
	onChange: (value: string) => void;
	icon?: (props: ComponentProps<'svg'>) => ReactElement;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
	({ value, rows = 5, className, hookState, placeholder, icon, onChange }, ref) => {
		const Icon = icon;
		const translate = useTranslation();

		return (
			<div>
				<div className="w-full relative">
					<textarea
						ref={ref}
						rows={rows}
						value={value}
						onChange={(ev) => onChange(ev.target.value)}
						placeholder={placeholder}
						className={classNames(
							'w-full block border border-hairline-light bg-white text-obsidian font-mono text-base sm:text-sm placeholder:text-gray-400 placeholder:uppercase placeholder:text-xs placeholder:tracking-[0.02em] sm:placeholder:tracking-[0.08em] py-3 px-4 focus:outline-none focus:border-sea-green-500 focus:ring-1 focus:ring-sea-green-500 transition-colors',
							{
								'pr-10': !!icon,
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

Textarea.displayName = 'Textarea';
