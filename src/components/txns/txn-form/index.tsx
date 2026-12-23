import { useSelector } from "@tanstack/react-form";
import { useState } from "react";
import { useDeleteTxn } from "#/client/actions/txn.actions";
import { useGetMemberOptions } from "#/client/actions/users.actions";
import { Badge } from "#/components/ui/badge";
import { useTypedAppFormContext } from "#/components/ui/form/hooks";
import { useModal } from "#/components/ui/modal";
import { COMMITTEE, TXN_TYPE } from "#/lib/constants";
import { getDefaultBooking } from "#/lib/utils";
import { Route } from "#/routes/__root";
import { useCart } from "#/stores/cart";
import { Button } from "@/components/ui/button";
import { AnnadaanForm } from "./annadaan-form";
import { DonorNameInput } from "./donor-name-input";
import { TempleItemForm } from "./temple-item-form";
import { useTxnFormContext } from "./txn-form-context";

export function TxnForm() {
	const [isDeleting, setIsDeleting] = useState(false);
	const { auth } = Route.useRouteContext();
	const txnFormOptions = useTxnFormContext();
	const form = useTypedAppFormContext({ ...txnFormOptions });
	const { modalId, closeModal } = useModal();
	const id = useSelector(form.store, (state) => state.values.id);
	const committee = useSelector(form.store, (state) => state.values.committee);
	const year = useSelector(form.store, (state) => state.values.year);
	const txnType = useSelector(form.store, (state) => state.values.txnType);
	const isItemized = useSelector(
		form.store,
		(state) => !!state.values.donation.isItemized,
	);

	const isEditing = Boolean(id);
	const isDonation = txnType === TXN_TYPE.DONATION;
	const isExpense = txnType === TXN_TYPE.EXPENSE;
	const isTransfer = txnType === TXN_TYPE.TRANSFER;

	const { mutate: deleteTxn } = useDeleteTxn();
	const clrCart = useCart((state) => state.clearCart);

	const { data: memberOptions = [], isLoading: loading1 } =
		useGetMemberOptions(committee);

	const clearCart = () => {
		form.setFieldValue("donation.bookings", [
			getDefaultBooking(committee, year),
		]);
		form.setFieldValue("amount", 0);
		clrCart();
		closeModal(modalId);
	};

	// const resident = useSelector(form.store, (state) => state.errorMap);

	return (
		<div className="flex flex-col gap-8">
			<Badge
				variant={isDeleting ? "destructive" : "success"}
				className="capitalize text-base md:text-lg mx-auto py-2 w-full rounded-sm"
			>
				You are {isDeleting ? "Deleting" : isEditing ? "Editing" : "Adding"}{" "}
				{isItemized
					? committee === COMMITTEE.CULTURAL
						? "Annadaan"
						: "Temple Items"
					: committee}{" "}
				{txnType}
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

						{!isItemized && (
							<form.AppField name={"amount"}>
								{(field) => (
									<field.AmountInput
										label="Amount"
										disabled={isDeleting || isItemized}
									/>
								)}
							</form.AppField>
						)}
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

					<div className="flex flex-col gap-3 sm:flex-row sm:gap-6">
						{isDonation && (
							<form.AppField name={"donation.isExternal"}>
								{(field) => (
									<field.BooleanInput
										label="External donation?"
										description="Not from resident"
										descClass="text-xs"
										disabled={isEditing || isDeleting}
									/>
								)}
							</form.AppField>
						)}

						<form.AppField name={"isCashTxn"}>
							{(field) => (
								<field.BooleanInput
									label="Is Cash Txn?"
									disabled={isDeleting}
								/>
							)}
						</form.AppField>
					</div>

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

							return <DonorNameInput isDeleting={isDeleting} />;
						}}
					</form.Subscribe>

					<form.AppField name={"userId"}>
						{(field) => (
							<field.SelectInput
								label={isDonation ? "Receiver" : "Paid By"}
								entity={"User"}
								options={memberOptions}
								isLoading={loading1}
								disabled={isDeleting || (isTransfer && isEditing)}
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
											disabled={isDeleting || (isTransfer && isEditing)}
										/>
									)}
								</form.AppField>
							);
						}}
					</form.Subscribe>
				</div>

				{!isItemized && (
					<form.AppField name={"remarks"}>
						{(field) => (
							<field.TextInput
								label="Additional Remarks"
								disabled={isDeleting}
							/>
						)}
					</form.AppField>
				)}

				<form.Subscribe
					selector={(state) => ({
						isItemized: !!state.values.donation?.isItemized,
						committee: state.values.committee,
					})}
				>
					{({ isItemized, committee }) => {
						if (!isItemized) return null;

						if (committee === COMMITTEE.CULTURAL)
							return (
								<AnnadaanForm isEditing={isEditing} isDeleting={isDeleting} />
							);

						return (
							<TempleItemForm isEditing={isEditing} isDeleting={isDeleting} />
						);
					}}
				</form.Subscribe>

				<div className="flex items-center justify-end gap-4">
					<form.Subscribe
						selector={(state) => ({
							isDirty: state.isDirty,
						})}
					>
						{({ isDirty }) => {
							if (
								(!isDirty || isItemized) &&
								auth?.role === "ADMIN" &&
								isEditing &&
								!isDeleting
							)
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
					{auth?.role === "ADMIN" && isDeleting && (
						<Button
							type="button"
							variant="destructive"
							size={"sm"}
							onClick={() => deleteTxn({ data: { id } })}
						>
							Confirm Delete
						</Button>
					)}

					{!isEditing && !isDeleting && isItemized && (
						<Button variant={"outline"} onClick={clearCart} type="button">
							Clear Cart
						</Button>
					)}

					{!isDeleting && <form.SubmitButton label="Submit" />}
				</div>
			</form.AppForm>
		</div>
	);
}
