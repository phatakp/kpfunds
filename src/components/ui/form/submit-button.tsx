import type { VariantProps } from "class-variance-authority";
import type { PropsWithChildren } from "react";
import { Button, type buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Skeleton } from "../skeleton";
import { useFormContext } from "./hooks";

export function SubmitButton({
	label,
	className,
	variant = "default",
}: PropsWithChildren & {
	label: string;
	className?: string;
	isLoading?: boolean;
	variant?: VariantProps<typeof buttonVariants>["variant"];
}) {
	const form = useFormContext();

	return (
		<form.Subscribe
			selector={(state) => ({
				isSubmitting: state.isSubmitting,
				canSubmit: state.canSubmit,
				isDirty: state.isDirty,
			})}
		>
			{({ isSubmitting, canSubmit, isDirty }) => (
				<Button
					type="submit"
					variant={variant}
					isLoading={isSubmitting}
					disabled={!canSubmit || !isDirty}
					className={cn(className)}
				>
					{isSubmitting ? <Skeleton className="w-full h-10 min-w-25" /> : label}
				</Button>
			)}
		</form.Subscribe>
	);
}
