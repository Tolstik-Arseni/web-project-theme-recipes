import Link from "next/link"
import { LogoIcon, HomeIcon, FavIcon, PlusIcon } from "@/app/components/home/icons"
import styles from "@/app/page.module.css"

const navButtons = [
	{
		icon: <LogoIcon />,
		ref: "/",
		label: "На главную"
	},
	{
		icon: <HomeIcon />,
		ref: "/",
		label: "Каталог рецептов"
	},
	{
		icon: <FavIcon />,
		ref: "/favorites",
		label: "Избранное"
	},
	{
		icon: <PlusIcon />,
		ref: "/recipes/new",
		label: "Создать рецепт"
	},
]

export function SideBar() {
	return (
		<aside className={styles.sidebar}>
			<div className={styles.sidebarNav}>
				{navButtons
					.map((item, index) => (
						<Link
							key={index}
							href={item.ref}
							className={styles.navButton}
							aria-label={item.label}
						>
							{item.icon}
						</Link>
					))
				}
			</div>
		</aside>
	)
}