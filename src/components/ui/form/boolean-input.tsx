/** biome-ignore-all lint/a11y/useSemanticElements: <ignore> */

import { CheckIcon } from "lucide-react";
import { cn } from "#/lib/utils";
import { Button } from "../button";
import { type FormBaseProps, FormInputBase } from "./base";
import { useFieldContext } from "./hooks";

type Props = FormBaseProps;

export const BooleanInput = ({ className, ...props }: Props) => {
	const field = useFieldContext<boolean>();

	return (
		<FormInputBase {...props}>
			<Button
				type="button"
				variant={field.state.value ? "default" : "outline"}
				size={"icon-sm"}
				onClick={() => field.setValue((p) => !p)}
				disabled={props.disabled}
				className={cn(props.disabled && "opacity-80")}
			>
				{field.state.value && <CheckIcon />}
			</Button>
		</FormInputBase>
	);
};
