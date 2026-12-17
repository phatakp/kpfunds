/** biome-ignore-all lint/a11y/useSemanticElements: <ignore> */

import type { ComponentPropsWithoutRef, ReactNode } from "react";
import {
	Field,
	FieldContent,
	FieldDescription,
	FieldError,
	FieldLabel,
} from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useFieldContext } from "./hooks";

export type FormBaseProps = ComponentPropsWithoutRef<"input"> & {
	label: string;
	labelClass?: string;
	descClass?: string;
	icon?: ReactNode;
	description?: ReactNode;
	isLoading?: boolean;
	isBoolean?: boolean;
};

export const FormInputBase = ({
	children,
	className,
	label,
	labelClass,
	descClass,
	description,
	required = true,
	isLoading = false,
	isBoolean = false,
	...props
}: FormBaseProps) => {
	const field = useFieldContext<string | undefined>();
	const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;

	return (
		<Field
			data-invalid={isInvalid}
			className={cn(
				"transition-all duration-500 ease-in-out animate-in group",
				className,
			)}
		>
			<FieldContent
				className={cn(
					"relative transition-all duration-500 ease-in-out",
					isBoolean && "flex flex-row-reverse gap-2 justify-end",
				)}
			>
				<FieldLabel
					htmlFor={field.name}
					className={cn(
						"transition-all duration-500 ease-in-out text-muted-foreground group-disabled:text-muted",
						" px-1  z-2 text-sm  group-focus:text-xs  group-focus:z-10",
						"",
						isBoolean
							? "inline-flex"
							: "absolute -translate-y-1/2 left-3 -top-0.5 text-xs bg-card z-10 group-focus:-top-0.5 group-focus:bg-card",
						props.disabled && "opacity-50",
						labelClass,
					)}
				>
					{label} {!required && "(Optional)"}
				</FieldLabel>

				{isLoading ? <Skeleton className="h-10 w-full" /> : children}
				{description && !isBoolean && (
					<FieldDescription className={cn("text-xs", descClass)}>
						{description}
					</FieldDescription>
				)}
				{isInvalid && !isBoolean && (
					<FieldError errors={field.state.meta.errors} />
				)}
			</FieldContent>
		</Field>
	);
};
