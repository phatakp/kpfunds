/** biome-ignore-all lint/a11y/useSemanticElements: <ignore> */

import type { VariantProps } from "class-variance-authority";
import { CheckIcon } from "lucide-react";
import { cn } from "#/lib/utils";
import { Button, type buttonVariants } from "@/components/ui/button";
import { type FormBaseProps, FormInputBase } from "./base";
import { useFieldContext } from "./hooks";

type Props = FormBaseProps & VariantProps<typeof buttonVariants>;

export const BooleanInput = ({
	className,
	variant = "outline",
	...props
}: Props) => {
	const field = useFieldContext<boolean>();

	return (
		<FormInputBase {...props} orientation={"horizontal"}>
			<Button
				type="button"
				variant={field.state.value ? "default" : variant}
				size={"icon-xs"}
				onClick={() => field.setValue((p) => !p)}
				disabled={props.disabled}
				className={cn("", props.disabled && "opacity-80")}
			>
				{field.state.value && <CheckIcon />}
			</Button>
		</FormInputBase>
	);
};
