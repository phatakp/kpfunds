/** biome-ignore-all lint/a11y/useSemanticElements: <ignore> */

import { format } from "date-fns";
import { DateRangeInput } from "@/components/ui/inputs/date-range-input";
import { type FormBaseProps, FormInputBase } from "./base";
import { DisabledInput } from "./disabled-input";
import { useFieldContext } from "./hooks";

type Props = FormBaseProps & {};

export const FormDateRange = (props: Props) => {
	const field = useFieldContext<{ from: string; to: string }>();

	if (props.disabled)
		return (
			<DisabledInput
				label={props.label}
				value={`${format(field.state.value.from, "LLL dd, y")} -
								${format(field.state.value.to, "LLL dd, y")}`}
			/>
		);

	return (
		<FormInputBase {...props}>
			<DateRangeInput
				value={field.state.value}
				setValue={(v) => {
					field.setValue(v);
				}}
				disabled={props.disabled}
			/>
		</FormInputBase>
	);
};
