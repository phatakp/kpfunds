import { formOptions, useSelector } from "@tanstack/react-form";
import { format } from "date-fns";
import { useState } from "react";
import type z4 from "zod/v4";
import {
	useCreateTxn,
	useDeleteTxn,
	useUpdateTxn,
} from "#/client/actions/txn.actions";
import { useAppForm } from "#/components/ui/form/hooks";
import { TxnFormSchema } from "#/integrations/zod/txn.schema";
import { TXN_TYPE } from "#/lib/constants";
import { normalizeMoney } from "#/lib/utils";
import { Route } from "#/routes/__root";
import type { Building, Committee, TxnType } from "#/types/enums";
import type { FullTransaction } from "#/types/txns";
import { Button } from "@/components/ui/button";
import { DonorNameInput } from "./donor-name-input";
import { FlatInput } from "./flat-input";
import { UserInput } from "./user-input";

type Props = {
	committee: Committee;
	year: number;
	type: TxnType;
	txn?: FullTransaction;
};
export function TxnForm({ committee, year, type, txn }: Props) {
	const { auth } = Route.useRouteContext();
	const isEditing = Boolean(txn?.id);
	const [isDeleting, setIsDeleting] = useState(false);
	const [building, flat] = txn?.donation?.resident?.flatId?.split("-") ?? [
		undefined,
		undefined,
	];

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
			txnType: type,
			isCashTxn: Boolean(txn?.isCashTxn),
			userId: auth.userId as string,
			toUserId: "" as string | undefined,
			donation: {
				building: building ? (building as Building) : "",
				flat: flat ? Number(flat) : 0,
				donorName: txn?.donation?.resident?.name ?? "",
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

	// const error = useSelector(form.store, (state) => state.errorMap);
	// console.log(JSON.stringify(error, null, 4));

	return (
		<form
			className="flex flex-col gap-7"
			onSubmit={(e) => {
				e.preventDefault();
				form.handleSubmit();
			}}
		>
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

					<form.AppField name={"donation.isExternal"}>
						{(field) => (
							<field.BooleanInput
								isBoolean
								label="External donation? Not from resident"
								disabled={isEditing || isDeleting}
							/>
						)}
					</form.AppField>

					<form.Subscribe
						selector={(state) => ({
							isExternal: !!state.values.donation?.isExternal,
							building: state.values.donation?.building,
							flat: state.values.donation?.flat,
						})}
					>
						{({ isExternal, building, flat }) => {
							if (isExternal)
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

							return (
								<div className="flex flex-col gap-6">
									<FlatInput
										options={txnFormOptions}
										isDeleting={isDeleting}
										isEditing={isEditing}
									/>

									{!!building && !!flat && (
										<DonorNameInput
											options={txnFormOptions}
											isDeleting={isDeleting}
											isEditing={isEditing}
										/>
									)}
								</div>
							);
						}}
					</form.Subscribe>

					<UserInput options={txnFormOptions} isDeleting={isDeleting} />

					<form.AppField name={"isCashTxn"}>
						{(field) => (
							<field.BooleanInput
								isBoolean
								label="Is Cash Txn?"
								disabled={isDeleting}
							/>
						)}
					</form.AppField>
				</div>

				<div className="flex items-center justify-end gap-4">
					{auth.role === "ADMIN" && isEditing && !isDeleting && (
						<Button
							type="button"
							variant="destructive"
							size={"sm"}
							onClick={() => setIsDeleting(true)}
						>
							Delete
						</Button>
					)}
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
