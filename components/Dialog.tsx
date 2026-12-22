import { FC, Fragment, PropsWithChildren, ReactElement, useEffect, useRef } from 'react';
import { Transition } from '@headlessui/react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import classNames from 'classnames';
import { Heading } from './Heading';
import { useFocusTrap } from '../hooks/useFocusTrap';

export interface DialogProps extends PropsWithChildren {
	title?: string | ReactElement;
	description?: string | ReactElement;
	state: [boolean, (isOpen: boolean) => void];
}

export const Dialog: FC<DialogProps> = ({ state, title, children }) => {
	const [isOpen, setIsOpen] = state;
	const dialogContentRef = useRef<HTMLElement>(null);
	const dialogFocusTrap = useFocusTrap(dialogContentRef);

	useEffect(() => {
		if (isOpen) {
			dialogFocusTrap.activate();
		} else {
			dialogFocusTrap.deactivate();
		}
	}, [isOpen, dialogFocusTrap]);

	useEffect(() => {
		if (!isOpen) {
			return;
		}
		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';

		return () => {
			document.body.style.overflow = previousOverflow;
		};
	}, [isOpen]);

	return (
		<section className="z-50">
			<Transition
				show={isOpen}
				as={Fragment}
				enter="transition-opacity duration-200"
				enterFrom="opacity-0"
				enterTo="opacity-100"
				leave="transition-opacity duration-200"
				leaveFrom="opacity-100"
				leaveTo="opacity-0"
				afterLeave={() => setIsOpen(false)}
			>
				<div
					aria-hidden={!isOpen}
					className={classNames(
						'z-50 p-4 fixed flex inset-0 overflow-y-auto overflow-x-hidden justify-center',
						'backdrop-blur-xs bg-obsidian/80 h-full w-full'
					)}
				>
					<article
						ref={dialogContentRef}
						className="relative my-auto flex flex-col w-full max-w-2xl max-h-[90dvh] overflow-hidden border border-obsidian bg-paper text-obsidian"
					>
						<div className="flex shrink-0 items-center justify-between gap-3 px-4 sm:px-6 py-3.5 sm:py-4 border-b border-hairline-light bg-white">
							{title ? (
								<Heading level="5" className="min-w-0 break-words text-obsidian">
									{title}
								</Heading>
							) : (
								<span />
							)}
							<button
								type="button"
								aria-label="Schliessen"
								className="shrink-0 cursor-pointer p-2 -mr-1 border border-hairline-light bg-white text-obsidian hover:bg-obsidian hover:text-paper transition-colors"
								onClick={() => setIsOpen(false)}
							>
								<XMarkIcon className="h-5 w-5" />
							</button>
						</div>
						<div className="overflow-y-auto flex-1 min-h-0 p-4 sm:p-6">{children}</div>
					</article>
				</div>
			</Transition>
		</section>
	);
};

Dialog.displayName = 'Dialog';
