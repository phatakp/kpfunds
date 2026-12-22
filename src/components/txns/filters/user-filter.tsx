import { useSelector } from "@tanstack/react-form";
import { CheckIcon } from "lucide-react";
import { useState } from "react";
import { useGetMemberOptions } from "#/client/actions/users.actions";
import { Button } from "#/components/ui/button";
import { useTypedAppFormContext } from "#/components/ui/form/hooks";
import { useTxnFilterFormContext } from "./txn-filter-context";

export function UserFilter() {
	const [show, setShow] = useState(false);
	const options = useTxnFilterFormContext();
	const form = useTypedAppFormContext({ ...options });
	const committee = useSelector(form.store, (state) => state.values.committee);

	const { data: memberOptions = [], isLoading } =
		useGetMemberOptions(committee);

	return (
		<form.AppField name={"userId"}>
			{(field) => (
				<div className="flex items-center gap-4 h-10">
					<Button
						size={"icon-xs"}
						onClick={() => {
							setShow((p) => !p);
							field.setValue(undefined);
						}}
					>
						{show && <CheckIcon />}
					</Button>
					<span className="text-sm min-w-20">{!show && "Filter by "}User</span>
					{show && (
						<field.SelectInput
							label={``}
							entity="User"
							options={memberOptions}
							className="flex-1"
							isLoading={isLoading}
						/>
					)}
				</div>
			)}
		</form.AppField>
	);
}
