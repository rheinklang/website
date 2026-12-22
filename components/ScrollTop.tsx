import { ArrowUpIcon } from '@heroicons/react/24/outline';
import classNames from 'classnames';
import { FC, useCallback } from 'react';
import { useScrollPosition } from '../hooks/useScrollPosition';

export interface ScrollTopProps {
	threshold?: number;
}

export const ScrollTop: FC<ScrollTopProps> = ({ threshold = 500 }) => {
	const scrollPosition = useScrollPosition();

	const handleScrollTop = useCallback(() => {
		window.scrollTo({
			behavior: 'smooth',
			top: 0,
		});
	}, []);

	return (
		<button
			type="button"
			aria-label="Nach oben scrollen"
			className={classNames(
				'z-30 bg-obsidian text-slightly-rose-400 border border-sea-green-400 w-10 h-10 fixed right-5 bottom-5 flex items-center justify-center cursor-pointer',
				'transition-all duration-200',
				'hover:bg-slightly-rose-400 hover:text-obsidian hover:border-slightly-rose-400',
				{
					'invisible opacity-0 pointer-events-none': scrollPosition <= threshold,
					'visible opacity-100': scrollPosition > threshold,
				}
			)}
			onClick={handleScrollTop}
		>
			<ArrowUpIcon className="h-4 w-4" />
		</button>
	);
};

ScrollTop.displayName = 'ScrollTop';
