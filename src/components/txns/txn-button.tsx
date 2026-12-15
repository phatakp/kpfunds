import type { VariantProps } from "class-variance-authority";
import type { ReactNode } from "react";
import { cn } from "#/lib/utils";
import { buttonVariants } from "../ui/button";
import { Modal } from "../ui/modal";
import { TxnForm } from "./txn-form";

type Props = VariantProps<typeof buttonVariants> & {
	children: ReactNode;
	className?: string;
};
export function TxnButton({
	children,
	variant = "default",
	size = "icon",
	className,
}: Props) {
	return (
		<Modal
			headerClass={cn(
				"bg-linear-to-br from-primary via-primary/60 to-primary/30 p-4 text-primary-foreground rounded-t-lg text-xl",
			)}
			closeBtnClass="text-primary-foreground hover:text-accent"
			btnClass={cn(buttonVariants({ variant, size, className }))}
			title={`Create Txn`}
			content={<TxnForm />}
		>
			{children}
		</Modal>
	);
}
