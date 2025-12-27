import styles from "/src/app/page.module.css";
import { NotFoundIcon } from "@/app/components/home/icons"

export default function NotFoundPage() {
	return (
		<div className={styles.notFoundContent}>
			<p>404</p>
			<span>Такой страницы не найдено</span>
			<span>Кажись рецепты проплыли мимо Вас :(</span>
			<NotFoundIcon size={500}/>
		</div>
	)
}