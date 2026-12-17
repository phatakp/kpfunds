import { BUILDING } from "#/lib/constants";
import type { Building } from "#/types/enums";

import { withFieldGroup } from "@/components/ui/form/hooks";

type FlatNumber = {
	building: Building;
	flat: number;
};

// Used at compile-time for type inference and field mapping
const defaultValues: FlatNumber = {
	building: BUILDING.A,
	flat: 0,
};

const BUILDING_OPTIONS = Object.values(BUILDING).map((building) => ({
	label: building,
	value: building,
}));

export const FlatNumberInput = withFieldGroup({
	defaultValues,
	props: {
		labelClass: "",
	},
	render: function Render({ group, labelClass }) {
		return (
			<div className="flex">
				<group.AppField name="building">
					{(field) => (
						<field.SelectInput
							label={"Building"}
							entity="Building"
							options={BUILDING_OPTIONS}
							labelClass={labelClass}
						/>
					)}
				</group.AppField>
				<group.AppField name="flat">
					{(field) => (
						<field.TextInput
							label={"Flat"}
							showClearButton={field.state.value !== 0}
							type="number"
							labelClass={labelClass}
							value={parseInt(field.state.value?.toString() ?? "0", 10)}
						/>
					)}
				</group.AppField>
			</div>
		);
	},
});
