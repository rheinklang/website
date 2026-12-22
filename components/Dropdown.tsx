import { ComponentProps, forwardRef, Fragment, ReactElement } from 'react';
import { Listbox, ListboxButton, ListboxOption, ListboxOptions, Transition } from '@headlessui/react';
import { CheckIcon, ChevronUpDownIcon } from '@heroicons/react/24/outline';
import classNames from 'classnames';
import { ControllerFieldState } from 'react-hook-form';
import { useTranslation } from '../hooks/useTranslation';

export interface DropdownOption {
	id: string;
	label: string;
	disabled?: boolean;
}

export interface DropdownProps {
	placeholder: string;
	value?: string;
	options?: DropdownOption[];
	hookState?: ControllerFieldState;
	onChange: (value: string | undefined) => void;
	icon?: (props: ComponentProps<'svg'>) => ReactElement;
}

export const Dropdown = forwardRef<HTMLInputElement, DropdownProps>(
	({ placeholder, value, onChange, hookState, icon, options = [] }) => {
		const Icon = icon || ChevronUpDownIcon;
		const activeLabel = options.find((option) => option.id === value)?.label;
		const translate = useTranslation();

		return (
			<div>
				<Listbox value={value} onChange={(val) => onChange(val)}>
					<div className="relative w-full">
						<ListboxButton
							className={classNames(
								'w-full h-12 border border-hairline-light text-left py-2 px-4 bg-white text-obsidian font-mono text-base sm:text-sm focus:outline-none focus:border-sea-green-500 focus:ring-1 focus:ring-sea-green-500 transition-colors',
								{
									'bg-slightly-rose-50 border-slightly-rose-700': hookState && !!hookState.error,
								}
							)}
						>
							<span
								className={classNames('block truncate pr-7', {
									'text-gray-400 uppercase text-xs tracking-[0.08em]': !value,
								})}
							>
								{activeLabel || placeholder}
							</span>
							<span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
								<Icon className="w-4 h-4 text-gray-400" aria-hidden="true" />
							</span>
						</ListboxButton>
						<Transition
							as={Fragment}
							leave="transition ease-in duration-100"
							leaveFrom="opacity-100"
							leaveTo="opacity-0"
						>
							<ListboxOptions className="absolute z-20 w-full mt-1 overflow-auto font-mono text-xs bg-white border border-obsidian max-h-60 focus:outline-none divide-y divide-hairline-light">
								<ListboxOption value={undefined} disabled={false}>
									<span className="block cursor-pointer select-none relative py-3 pl-10 pr-4 text-gray-400 uppercase tracking-[0.08em] hover:bg-paper">
										Zurücksetzen
									</span>
								</ListboxOption>
								{options.map((option) => (
									<ListboxOption
										key={option.id}
										value={option.id}
										disabled={!!option.disabled}
										className={({ focus, disabled }) =>
											classNames('cursor-pointer select-none relative py-3 pl-10 pr-4', {
												'bg-paper text-obsidian font-bold': focus,
												'text-gray-300 cursor-not-allowed': disabled,
											})
										}
									>
										{({ selected }) => (
											<>
												<span>{option.label}</span>
												{selected && (
													<span className="absolute inset-y-0 left-0 flex items-center pl-3 text-sea-green-500">
														<CheckIcon className="w-4 h-4" aria-hidden="true" />
													</span>
												)}
											</>
										)}
									</ListboxOption>
								))}
							</ListboxOptions>
						</Transition>
					</div>
				</Listbox>
				{hookState && hookState.error && (
					<p className="font-mono text-[11px] uppercase tracking-[0.06em] mt-1.5 text-slightly-rose-700">
						{translate(`forms.error.${hookState.error.type}`)}
					</p>
				)}
			</div>
		);
	}
);

Dropdown.displayName = 'Dropdown';
