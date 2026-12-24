/** biome-ignore-all lint/a11y/useSemanticElements: <ignore> */

import { XIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "#/lib/utils";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupInput,
} from "@/components/ui/input-group";
import { type FormBaseProps, FormInputBase } from "./base";
import { DisabledInput } from "./disabled-input";
import { useFieldContext } from "./hooks";

type Props = FormBaseProps & {
	showClearButton?: boolean;
	icon?: ReactNode;
};

export const TextInput = ({
	icon,
	showClearButton = false,
	...props
}: Props) => {
	const field = useFieldContext<string | number | undefined>();
	const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
	const {
		value: _ignoredValue,
		onChange: _ignoredOnChange,
		...cleanProps
	} = props;

	if (props.disabled)
		return <DisabledInput label={props.label} value={field.state.value} />;

	return (
		<FormInputBase {...props}>
			<InputGroup className={cn("bg-input/30", props.disabled && "opacity-80")}>
				{icon && <InputGroupAddon>{icon}</InputGroupAddon>}
				<InputGroupInput
					{...cleanProps}
					placeholder={""}
					name={field.name}
					value={
						field.state.value && field.state.value !== "0"
							? field.state.value
							: ""
					}
					onBlur={field.handleBlur}
					onChange={(e) =>
						field.handleChange(
							e.target.value === "" && props.type === "number"
								? 0
								: e.target.value === ""
									? undefined
									: props.type === "number"
										? +e.target.value
										: e.target.value,
						)
					}
					onFocus={(e) => e.target.select()}
					aria-invalid={isInvalid}
					className="w-full"
				/>
				{showClearButton && field.state.value && (
					<InputGroupAddon align="inline-end">
						<InputGroupButton
							variant={"secondary"}
							aria-label="Clear"
							title="Clear"
							size="icon-xs"
							onClick={() => {
								field.setValue("");
							}}
						>
							<XIcon />
						</InputGroupButton>
					</InputGroupAddon>
				)}
			</InputGroup>
		</FormInputBase>
	);
};
