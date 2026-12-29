import { useSelector } from "@tanstack/react-form";
import { CheckIcon, FilterIcon } from "lucide-react";
import { useGetActiveMemberOptions } from "#/client/actions/users.actions";
import { Button } from "#/components/ui/button";
import { useTypedAppFormContext } from "#/components/ui/form/hooks";
import {
	BUILDING,
	COMMITTEE,
	DONATION_FILTER,
	TXN_TYPE,
} from "#/lib/constants";
import { cn, getEnumOptions } from "#/lib/utils";
import { Route } from "#/routes/__root";
import {
	Field,
	FieldDescription,
	FieldLabel,
	FieldLegend,
	FieldSet,
} from "@/components/ui/field";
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
	const donation = useSelector(form.store, (state) => state.values.donation);
	const isDonation = txnType === TXN_TYPE.DONATION;
	const isCultural = committee === COMMITTEE.CULTURAL;

	// console.log(form.state.values);

	const { data: memberOptions = [], isLoading } =
		useGetActiveMemberOptions(committee);

	const years = Array.from({ length: 5 }, (_, i) => config.activeYear - i)
		.filter((y) => y >= 2025)
		.map((c) => ({ label: c.toString(), value: c.toString() }));

	return (
		<div
			className={cn(
				"flex flex-col gap-4 p-4 bg-[url('https://images.unsplash.com/photo-1714636608872-048fc9231892?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D')] dark:bg-[url('https://images.unsplash.com/photo-1578662996442-48f60103fc96?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D')] transition-all duration-500 ease-in-out rounded-none",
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
				{isCultural && (
					<div className="w-fit">
						<form.AppField
							name={"year"}
							listeners={{
								onChange: () => {
									form.setFieldValue("page", 1);
									form.setFieldValue("query", undefined);
								},
							}}
						>
							{(field) => (
								<field.FilterInput label="Year" options={years} hideClear />
							)}
						</form.AppField>
					</div>
				)}

				<div className={cn("w-fit")}>
					<form.AppField
						name={"txnType"}
						listeners={{
							onChange: ({ value }) => {
								form.setFieldValue("page", 1);
								if (value) form.setFieldValue("query", undefined);
							},
						}}
					>
						{(field) => (
							<field.FilterInput
								label="TxnType"
								options={getEnumOptions(TXN_TYPE)}
							/>
						)}
					</form.AppField>
				</div>

				{isDonation && donation !== DONATION_FILTER.EXTERNAL && (
					<div className={cn("w-fit")}>
						<form.AppField
							name={"building"}
							listeners={{
								onChange: ({ value }) => {
									form.setFieldValue("page", 1);
									if (value) form.setFieldValue("query", undefined);
								},
							}}
						>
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
					<form.AppField
						name={"userId"}
						listeners={{
							onChange: ({ value }) => {
								form.setFieldValue("page", 1);
								if (value) form.setFieldValue("mine", false);
							},
						}}
					>
						{(field) => (
							<field.FilterInput
								label="User"
								options={memberOptions}
								isLoading={isLoading}
							/>
						)}
					</form.AppField>
				</div>

				<div className={cn("w-fit")}>
					<form.AppField
						name={"month"}
						listeners={{
							onChange: () => {
								form.setFieldValue("page", 1);
							},
						}}
					>
						{(field) => <field.FilterInput label="Month" isDate options={[]} />}
					</form.AppField>
				</div>
			</div>

			<div className="flex flex-col gap-2">
				<form.AppField
					name={"mine"}
					listeners={{
						onChange: ({ value }) => {
							form.setFieldValue("page", 1);
							if (value) form.setFieldValue("userId", undefined);
						},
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
					<FieldSet className="w-full mt-8">
						<FieldLegend variant="legend">Donation Filters</FieldLegend>
						<FieldDescription>
							Select one of the option(s) below if required
						</FieldDescription>

						{Object.values(DONATION_FILTER).map((d) => (
							<Field key={d} orientation="horizontal" className="">
								<Button
									type="button"
									variant={donation === d ? "default" : "outline"}
									size={"icon-xs"}
									onClick={() => {
										form.setFieldValue(
											"donation",
											donation === d ? undefined : d,
										);
										form.setFieldValue("page", 1);
									}}
								>
									{donation === d && <CheckIcon />}
								</Button>

								<FieldLabel
									htmlFor={`item-${d}`}
									className="font-normal text-sm"
								>
									{d === "external" && `Only external (non-resident) donations`}
									{d === "additional" &&
										`Only additional donations from residents`}
									{d === "initial" && `Only initial donations from residents`}
									{d === "items" &&
										`Only ${isCultural ? "Annadaan" : "Temple Item"} donations`}
								</FieldLabel>
							</Field>
						))}
					</FieldSet>
				)}
			</div>
		</div>
	);
}
