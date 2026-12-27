/** biome-ignore-all lint/a11y/useSemanticElements: <ignore> */

import { format } from "date-fns";
import { DateInput } from "@/components/ui/inputs/date-input";
import { type FormBaseProps, FormInputBase } from "./base";
import { DisabledInput } from "./disabled-input";
import { useFieldContext } from "./hooks";

type Props = FormBaseProps & {};

export const FormDateInput = (props: Props) => {
	const field = useFieldContext<string>();

	if (props.disabled)
		return (
			<DisabledInput
				label={props.label}
				value={format(new Date(field.state.value), "PP")}
			/>
		);

	return (
		<FormInputBase {...props}>
			<DateInput
				value={field.state.value}
				setValue={(v) => {
					field.setValue(v);
				}}
				disabled={props.disabled}
			/>
		</FormInputBase>
	);
};
