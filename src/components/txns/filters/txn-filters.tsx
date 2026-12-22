import { useSelector } from "@tanstack/react-form";
import { FilterIcon } from "lucide-react";
import { useGetMemberOptions } from "#/client/actions/users.actions";
import { useTypedAppFormContext } from "#/components/ui/form/hooks";
import { BUILDING, COMMITTEE, TXN_TYPE } from "#/lib/constants";
import { cn, getEnumOptions } from "#/lib/utils";
import { Route } from "#/routes/__root";
import { useTxnFilterFormContext } from "./txn-filter-context";

type Props = {
	className?: string;
};
export function TxnFilters({ className }: Props) {
	const { config } = Route.useRouteContext();
	const options = useTxnFilterFormContext();
	const form = useTypedAppFormContext({ ...options });
	const txnType = useSelector(form.store, (state) => state.values.txnType);
	const committee = useSelector(form.store, (state) => state.values.committee);
	const isDonation = txnType === TXN_TYPE.DONATION;

	const { data: memberOptions = [], isLoading } =
		useGetMemberOptions(committee);

	const years = Array.from({ length: 5 }, (_, i) => config.activeYear - i)
		.filter((y) => y >= 2025)
		.map((c) => ({ label: c.toString(), value: c.toString() }));
	return (
		<div
			className={cn(
				"flex flex-col gap-4 p-4 bg-secondary transition-all duration-500 ease-in-out rounded-none",
				className,
			)}
		>
			<div className="flex items-center gap-2">
				<FilterIcon className="size-4" />
				<span>Filters</span>
			</div>
			<div
				className={cn(
					"flex gap-0.5 md:gap-2 w-full flex-wrap md:flex-flex-nowrap md:w-fit",
				)}
			>
				<div className="w-fit">
					<form.AppField name={"year"}>
						{(field) => (
							<field.FilterInput label="Year" options={years} hideClear />
						)}
					</form.AppField>
				</div>

				<div className={cn("w-fit")}>
					<form.AppField name={"txnType"}>
						{(field) => (
							<field.FilterInput
								label="TxnType"
								options={getEnumOptions(TXN_TYPE)}
							/>
						)}
					</form.AppField>
				</div>

				{isDonation && (
					<div className={cn("w-fit")}>
						<form.AppField name={"building"}>
							{(field) => (
								<field.FilterInput
									label="Building"
									options={getEnumOptions(BUILDING)}
								/>
							)}
						</form.AppField>
					</div>
				)}

				<div className={cn("w-fit")}>
					<form.AppField name={"userId"}>
						{(field) => (
							<field.FilterInput
								label="User"
								options={memberOptions}
								isLoading={isLoading}
							/>
						)}
					</form.AppField>
				</div>
			</div>

			<div className="flex flex-col gap-2">
				<form.AppField
					name={"mine"}
					listeners={{
						onChange: () => form.setFieldValue("userId", undefined),
					}}
				>
					{(field) => (
						<field.BooleanInput
							variant={"default"}
							label="Show My Transactions only"
							orientation={"horizontal"}
						/>
					)}
				</form.AppField>

				{isDonation && (
					<form.AppField name={"donationType"}>
						{(field) => (
							<field.BooleanInput
								variant={"default"}
								label={`Show ${committee === COMMITTEE.CULTURAL ? "Annnadaan" : "Temple Item"} donations only`}
								orientation={"horizontal"}
							/>
						)}
					</form.AppField>
				)}
			</div>
		</div>
	);
}
