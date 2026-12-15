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
			<FieldContent className="relative transition-all duration-500 ease-in-out">
				<FieldLabel
					htmlFor={field.name}
					className={cn(
						"transition-all duration-500 ease-in-out text-muted-foreground",
						" absolute top-1/2 -translate-y-1/2 left-3  px-1 bg-input z-2 text-sm group-focus:-top-0.5 group-focus:text-xs group-focus:bg-card group-focus::z-10",
						(field.state.value || field.state.value === "0") &&
							"-top-0.5 text-xs bg-card z-10",
						labelClass,
					)}
				>
					{label} {!required && "(Optional)"}
				</FieldLabel>

				{isLoading ? <Skeleton className="h-10 w-full" /> : children}
				{description && (
					<FieldDescription className={cn("text-xs", descClass)}>
						{description}
					</FieldDescription>
				)}
				{isInvalid && <FieldError errors={field.state.meta.errors} />}
			</FieldContent>
		</Field>
	);
};
