/** biome-ignore-all lint/a11y/useSemanticElements: <ignore> */

import { SelectInput } from "#/components/ui/inputs/select-input";
import type { SelectOption } from "#/types/common";
import { type FormBaseProps, FormInputBase } from "./base";
import { DisabledInput } from "./disabled-input";
import { useFieldContext } from "./hooks";

type Props = FormBaseProps & {
	options: SelectOption[];
	entity: string;
	isSearchable?: boolean;
	isCreatable?: boolean;
	hideClear?: boolean;
	onCreate?: () => void;
};

export const FormSelectInput = ({
	options,
	className,
	isSearchable = false,
	isCreatable = false,
	hideClear = false,
	onCreate,
	entity,
	...props
}: Props) => {
	const field = useFieldContext<SelectOption["value"]>();
	const curr = options.find((o) => o.value == field.state.value);

	if (props.disabled)
		return <DisabledInput label={props.label} value={curr?.label} />;

	return (
		<FormInputBase {...props}>
			<SelectInput
				entity={entity}
				value={field.state.value}
				setValue={field.setValue}
				options={options}
				disabled={props.disabled}
				isSearchable={isSearchable}
				isCreatable={isCreatable}
				hideClear={hideClear}
				onCreate={onCreate}
			/>
		</FormInputBase>
	);
};
