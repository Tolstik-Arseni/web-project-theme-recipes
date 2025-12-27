import styles from './page.module.css';

export default function LoadingPage() {
	return (
		<div className={styles.loadContent}>
			<div className={styles.load}></div>
			<p>Рецепты мчатся к Вам как только могут :)</p>
		</div>
	)
}