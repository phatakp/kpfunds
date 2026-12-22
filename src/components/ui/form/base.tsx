/** biome-ignore-all lint/a11y/useSemanticElements: <ignore> */

import type { VariantProps } from "class-variance-authority";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import {
	Field,
	FieldContent,
	FieldDescription,
	FieldError,
	FieldLabel,
	FieldTitle,
	type fieldVariants,
} from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useFieldContext } from "./hooks";

export type FormBaseProps = ComponentPropsWithoutRef<"input"> &
	VariantProps<typeof fieldVariants> & {
		label: string;
		labelClass?: string;
		descClass?: string;
		icon?: ReactNode;
		description?: ReactNode;
		isLoading?: boolean;
		hideLabel?: boolean;
	};

export const FormInputBase = ({
	orientation = "vertical",
	children,
	className,
	label,
	labelClass,
	descClass,
	description,
	isLoading = false,
	hideLabel = false,
	...props
}: FormBaseProps) => {
	const field = useFieldContext<string | undefined>();
	const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;

	return (
		<Field
			orientation={orientation}
			data-invalid={isInvalid}
			className={cn(
				"transition-all duration-500 ease-in-out animate-in group",
				orientation === "horizontal" && "w-fit",
				className,
			)}
		>
			{orientation === "horizontal" && (
				<>
					{children}
					<FieldContent className="gap-1">
						<FieldTitle
							className={cn(
								"transition-all duration-500 ease-in-out",
								" px-1 z-2 text-sm",
								props.disabled && "opacity-50",
								labelClass,
								hideLabel && "hidden",
							)}
						>
							{label}
						</FieldTitle>
						{description && (
							<FieldDescription className={cn("text-xs pl-1", descClass)}>
								{description}
							</FieldDescription>
						)}
					</FieldContent>
				</>
			)}
			{orientation !== "horizontal" && (
				<FieldContent
					className={cn("relative transition-all duration-500 ease-in-out")}
				>
					<FieldLabel
						htmlFor={field.name}
						className={cn(
							"transition-all duration-500 ease-in-out text-muted-foreground group-disabled:text-muted",
							" px-1 z-2 text-sm  group-focus:text-xs  group-focus:z-10",
							"absolute -translate-y-1/2 left-3 -top-0.5 text-xs bg-card z-10 group-focus:-top-0.5 group-focus:bg-card",
							props.disabled && "opacity-50",
							labelClass,
							hideLabel && "hidden",
						)}
					>
						{label}
					</FieldLabel>

					{isLoading ? <Skeleton className="h-10 w-full" /> : children}

					{description && (
						<FieldDescription className={cn("text-xs", descClass)}>
							{description}
						</FieldDescription>
					)}
					{isInvalid && <FieldError errors={field.state.meta.errors} />}
				</FieldContent>
			)}
		</Field>
	);
};
