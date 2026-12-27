/** biome-ignore-all lint/a11y/useSemanticElements: <ignore> */

import type { ReactNode } from "react";
import { TextInput } from "#/components/ui/inputs/text-input";
import { type FormBaseProps, FormInputBase } from "./base";
import { DisabledInput } from "./disabled-input";
import { useFieldContext } from "./hooks";

type Props = FormBaseProps & {
	showClearButton?: boolean;
	icon?: ReactNode;
};

export const FormTextInput = ({
	icon,
	showClearButton = false,
	...props
}: Props) => {
	const field = useFieldContext<string | number | undefined>();
	const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;

	if (props.disabled)
		return <DisabledInput label={props.label} value={field.state.value} />;

	return (
		<FormInputBase {...props}>
			<TextInput
				name={field.name}
				value={
					field.state.value && field.state.value !== "0"
						? field.state.value
						: ""
				}
				setValue={field.handleChange}
				handleBlur={field.handleBlur}
				className="w-full"
				icon={icon}
				showClearBtn={showClearButton}
				isInvalid={isInvalid}
				disabled={props.disabled}
				placeholder={props.placeholder}
			/>
		</FormInputBase>
	);
};
