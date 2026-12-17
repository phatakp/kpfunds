import type { VariantProps } from "class-variance-authority";
import { useState } from "react";
import { TXN_TYPE } from "#/lib/constants";
import { cn } from "#/lib/utils";
import type { Committee, TxnType } from "#/types/enums";
import { Icon } from "@/components/shared/icon";
import { Button, type buttonVariants } from "@/components/ui/button";

import { TxnForm } from "./txn-form";

type Props = VariantProps<typeof buttonVariants> & {
	committee: Committee;
	year: number;
	className?: string;
	type?: TxnType;
	hideTitle?: boolean;
};

export function TxnButton({ committee, year }: Props) {
	const [active, setActive] = useState<TxnType>(TXN_TYPE.DONATION);

	return (
		<div className="flex items-center gap-4">
			{Object.values(TXN_TYPE).map((t) => (
				<Button
					key={t}
					variant={
						t === TXN_TYPE.DONATION
							? "success"
							: t === TXN_TYPE.EXPENSE
								? "destructive"
								: "secondary"
					}
					size={t === active ? "sm" : "icon"}
					asModal={t === active}
					onClick={() => setActive(t)}
					className="transition-all duration-300 ease-in-out"
					modalTitle={`Create ${committee} ${t}`}
					modalContent={<TxnForm type={t} committee={committee} year={year} />}
				>
					<Icon name={t} />
					<span className={cn("text-sm capitalize", t !== active && "hidden")}>
						New {t}
					</span>
				</Button>
			))}
		</div>
	);
}
