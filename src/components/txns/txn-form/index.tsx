import { formOptions } from "@tanstack/react-form";
import { format } from "date-fns";
import { useState } from "react";
import type z4 from "zod/v4";
import {
	useCreateTxn,
	useDeleteTxn,
	useUpdateTxn,
} from "#/client/actions/txn.actions";
import { useGetMemberOptions } from "#/client/actions/users.actions";
import { Badge } from "#/components/ui/badge";
import { useAppForm } from "#/components/ui/form/hooks";
import { TxnFormSchema } from "#/integrations/zod/txn.schema";
import { TXN_TYPE } from "#/lib/constants";
import { normalizeMoney } from "#/lib/utils";
import { Route } from "#/routes/__root";
import type { Committee, TxnType } from "#/types/enums";
import type { FullTransaction } from "#/types/txns";
import { Button } from "@/components/ui/button";
import { DonorNameInput } from "./donor-name-input";

type Props = {
	committee: Committee;
	year: number;
	type: TxnType;
	txn?: FullTransaction;
};
export function TxnForm({ committee, year, type, txn }: Props) {
	const { auth } = Route.useRouteContext();
	const isEditing = Boolean(txn?.id);
	const isDonation = type === TXN_TYPE.DONATION;
	const isExpense = type === TXN_TYPE.EXPENSE;
	const isTransfer = type === TXN_TYPE.TRANSFER;
	const [isDeleting, setIsDeleting] = useState(false);

	const txnFormOptions = formOptions({
		defaultValues: {
			id: txn?.id ?? "",
			committee,
			year,
			amount: txn?.amountPaise
				? normalizeMoney(txn.amountPaise, false, type === TXN_TYPE.EXPENSE)
				: 0,
			date: format(txn?.date ?? new Date(), "yyyy-MM-dd"),
			description: txn?.description ?? "",
			remarks: txn?.remarks ?? "",
			txnType: type,
			isCashTxn: Boolean(txn?.isCashTxn),
			isSelfFunded: Boolean(txn?.isSelfFunded),
			userId: txn?.userId ?? (auth.userId as string),
			toUserId: txn?.toUserId ?? "",
			donation: {
				flatId: "",
				residentId: txn?.donation?.resident?.id ?? "",
				isExternal: Boolean(txn?.donation?.isExternal),
			},
		} as z4.infer<typeof TxnFormSchema>,
	});

	const { mutate: newTxn } = useCreateTxn();
	const { mutate: updateTxn } = useUpdateTxn();
	const { mutate: deleteTxn } = useDeleteTxn();
	const form = useAppForm({
		...txnFormOptions,
		validators: { onSubmit: TxnFormSchema },
		onSubmit: ({ value }) => {
			if (isEditing) updateTxn({ data: value });
			else newTxn({ data: value });
		},
	});

	const { data: memberOptions = [], isLoading: loading1 } =
		useGetMemberOptions(committee);

	// const resident = useSelector(form.store, (state) => state.errorMap);
	// console.log(JSON.stringify(error, null, 4));

	return (
		<form
			className="flex flex-col gap-8"
			onSubmit={(e) => {
				e.preventDefault();
				form.handleSubmit();
			}}
		>
			<Badge
				variant={"success"}
				className="capitalize text-base md:text-lg mx-auto py-2 w-full rounded-sm"
			>
				You are {isDeleting ? "Deleting" : isEditing ? "Editing" : "Adding"}{" "}
				{committee} {type}
			</Badge>

			<form.AppForm>
				<form.ErrorMap />
				<div className="flex flex-col gap-6">
					<div className="grid md:grid-cols-2 gap-6 md:gap-4 w-full">
						<form.AppField name={"date"}>
							{(field) => (
								<field.DateInput label="Date" disabled={isDeleting} />
							)}
						</form.AppField>

						<form.AppField name={"amount"}>
							{(field) => (
								<field.AmountInput label="Amount" disabled={isDeleting} />
							)}
						</form.AppField>
					</div>

					{isExpense && (
						<form.AppField name={"isSelfFunded"}>
							{(field) => (
								<field.BooleanInput
									label="Is this self funded?"
									disabled={isDeleting}
									description={"Balance not updated for self funded"}
									descClass="text-xs"
								/>
							)}
						</form.AppField>
					)}

					{isDonation && (
						<form.AppField name={"donation.isExternal"}>
							{(field) => (
								<field.BooleanInput
									label="External donation? Not from resident"
									disabled={isEditing || isDeleting}
								/>
							)}
						</form.AppField>
					)}

					<form.Subscribe
						selector={(state) => ({
							isExternal: !!state.values.donation?.isExternal,
						})}
					>
						{({ isExternal }) => {
							if (isExternal || isExpense)
								return (
									<form.AppField name={"description"}>
										{(field) => (
											<field.TextInput
												label="Description"
												disabled={isDeleting}
											/>
										)}
									</form.AppField>
								);

							if (!isDonation) return null;

							return (
								<DonorNameInput
									options={txnFormOptions}
									isDeleting={isDeleting}
									isEditing={isEditing}
								/>
							);
						}}
					</form.Subscribe>

					<form.AppField name={"userId"}>
						{(field) => (
							<field.SelectInput
								label={isDonation ? "Receiver" : "Paid By"}
								entity={"User"}
								options={memberOptions}
								isLoading={loading1}
								disabled={isDeleting}
							/>
						)}
					</form.AppField>

					<form.Subscribe
						selector={(state) => ({
							userId: state.values.userId,
						})}
					>
						{({ userId }) => {
							if (!isTransfer) return null;
							const options = memberOptions.filter((o) => o.value !== userId);
							return (
								<form.AppField name={"toUserId"}>
									{(field) => (
										<field.SelectInput
											label={"Receiver"}
											entity={"User"}
											options={options}
											disabled={isDeleting}
										/>
									)}
								</form.AppField>
							);
						}}
					</form.Subscribe>

					{isDonation && (
						<form.AppField name={"isCashTxn"}>
							{(field) => (
								<field.BooleanInput
									label="Is Cash Txn?"
									disabled={isDeleting}
								/>
							)}
						</form.AppField>
					)}
				</div>

				<form.AppField name={"remarks"}>
					{(field) => (
						<field.TextInput label="Additional Remarks" disabled={isDeleting} />
					)}
				</form.AppField>

				<div className="flex items-center justify-end gap-4">
					<form.Subscribe
						selector={(state) => ({
							isDirty: state.isDirty,
						})}
					>
						{({ isDirty }) => {
							if (!isDirty && auth.role === "ADMIN" && isEditing && !isDeleting)
								return (
									<Button
										type="button"
										variant="destructive"
										size={"sm"}
										onClick={() => setIsDeleting(true)}
									>
										Delete
									</Button>
								);
						}}
					</form.Subscribe>
					{auth.role === "ADMIN" && isDeleting && (
						<Button
							type="button"
							variant="destructive"
							size={"sm"}
							onClick={() => deleteTxn({ data: { id: txn?.id as string } })}
						>
							Confirm Delete
						</Button>
					)}

					{!isDeleting && <form.SubmitButton label="Submit" />}
				</div>
			</form.AppForm>
		</form>
	);
}
