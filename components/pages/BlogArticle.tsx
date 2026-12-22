import { ArrowLeftIcon, ShareIcon } from '@heroicons/react/24/outline';
import { useRouter } from 'next/router';
import { FC } from 'react';
import { getArticleBySlug } from '../../api/articles';
import { useTranslation } from '../../hooks/useTranslation';
import { formatCreationDate } from '../../utils/date';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { ButtonGroup } from '../ButtonGroup';
import { ContentConstraint } from '../ContentConstraint';
import { CrosshairFrame } from '../CrosshairFrame';
import { Heading } from '../Heading';
import { Image } from '../Image';
import { Richtext } from '../Richtext';

export interface BlogArticleProps {
	article: Awaited<ReturnType<typeof getArticleBySlug>>;
}

export const BlogArticle: FC<BlogArticleProps> = ({ article }) => {
	const translate = useTranslation();
	const router = useRouter();

	return (
		<div className="bg-paper text-obsidian">
			<ContentConstraint tag="article" useCustomYSpace className="py-10 md:py-16 lg:max-w-4xl">
				<button
					type="button"
					className="inline-flex items-center py-1.5 font-mono text-xs font-bold uppercase tracking-[0.12em] cursor-pointer text-sea-green-500 hover:text-obsidian transition-colors mb-6"
					onClick={() => router.back()}
				>
					<ArrowLeftIcon className="inline-block h-4 w-4 mr-2" /> Alle Artikel
				</button>

				<CrosshairFrame
					as="div"
					className="border-hairline-light bg-white mb-10"
					crosshairColorClassName="bg-sea-green-500"
				>
					<header className="p-5 sm:p-6 md:p-10 border-b border-hairline-light bg-paper">
						<div className="flex flex-wrap items-center justify-between gap-3 mb-4">
							<Badge>{translate(`article.category.${article.category}`)}</Badge>
							<span className="font-mono text-xs font-bold uppercase tracking-[0.1em] text-sea-green-500 tabular-nums">
								{formatCreationDate(article._created)}
							</span>
						</div>
						<Heading level="1" className="text-obsidian mb-6">
							{article.title}
						</Heading>
						{article.author && (
							<div className="inline-flex flex-row items-center max-w-full border border-hairline-light bg-white pr-5">
								{article.author.image && (
									<Image
										preset="thumbnail"
										className="shrink-0 object-cover object-center w-12 h-12 border-r border-hairline-light"
										src={article.author.image?.path}
										alt={article.author.fullName}
									/>
								)}
								<div className="pl-3 py-1 min-w-0 font-mono">
									<p className="text-[10px] uppercase tracking-[0.12em] text-gray-400">
										Publiziert von
									</p>
									<p className="text-xs font-bold uppercase tracking-[0.06em] text-obsidian truncate">
										{article.author.fullName}
									</p>
								</div>
							</div>
						)}
					</header>

					<div className="p-5 sm:p-6 md:p-10">
						<Richtext
							as="section"
							content={`${article.content}`}
							className="max-w-none prose-headings:font-mono prose-headings:uppercase prose-a:text-sea-green-500"
						/>
						<footer className="mt-10 pt-6 border-t border-dashed border-hairline-light">
							<ButtonGroup className="justify-start md:w-fit">
								<Button
									type="primary"
									link={{
										href: `whatsapp://send?text=${article.title}%20https://rheinklang.events${router.asPath}`,
										action: 'share/whatsapp/share',
										icon: <ShareIcon className="inline h-4 w-4 ml-2" />,
									}}
								>
									WhatsApp
								</Button>
							</ButtonGroup>
						</footer>
					</div>
				</CrosshairFrame>
			</ContentConstraint>
		</div>
	);
};
