import { useSelector } from "@tanstack/react-form";
import { useDeleteTxn } from "#/client/actions/txn.actions";
import { useGetActiveMemberOptions } from "#/client/actions/users.actions";
import { Badge } from "#/components/ui/badge";
import { useTypedAppFormContext } from "#/components/ui/form/hooks";
import { useModal } from "#/components/ui/modal";
import { COMMITTEE, TXN_TYPE } from "#/lib/constants";
import { cn, getDefaultBooking } from "#/lib/utils";
import { Route } from "#/routes/__root";
import { useCart } from "#/stores/cart";
import { Button } from "@/components/ui/button";
import { AnnadaanForm } from "./annadaan-form";
import { DonorNameInput } from "./donor-name-input";
import { TempleItemForm } from "./temple-item-form";
import { useTxnFormContext } from "./txn-form-context";

type Props = {
	isViewOnly?: boolean;
	isEditing?: boolean;
	isDeleting?: boolean;
};

export function TxnForm({
	isViewOnly = false,
	isEditing = false,
	isDeleting = false,
}: Props) {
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
	const isRecurring = useSelector(
		form.store,
		(state) => !!state.values.isRecurring,
	);
	const isAdditional = useSelector(
		form.store,
		(state) => !!state.values.donation.isAdditional,
	);
	const isExternal = useSelector(
		form.store,
		(state) => !!state.values.donation.isExternal,
	);
	const isSelfFunded = useSelector(
		form.store,
		(state) => !!state.values.isSelfFunded,
	);
	const isCashTxn = useSelector(
		form.store,
		(state) => !!state.values.isCashTxn,
	);

	const { mutate: deleteTxn } = useDeleteTxn();
	const clrCart = useCart((state) => state.clearCart);
	const items = useCart((state) => state.items);

	const { data: memberOptions = [], isLoading: loading1 } =
		useGetActiveMemberOptions(committee);

	const isDonation = txnType === TXN_TYPE.DONATION;
	const isExpense = txnType === TXN_TYPE.EXPENSE;
	const isTransfer = txnType === TXN_TYPE.TRANSFER;
	const shouldHaveTxn = isViewOnly || isDeleting || isEditing;
	const isDisabled = isViewOnly || isDeleting;

	if (shouldHaveTxn && !id) return;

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
		<div className="flex flex-col gap-8 py-8">
			{!isViewOnly && (
				<Badge
					variant={shouldHaveTxn ? "destructive" : "success"}
					className="capitalize text-base md:text-lg mx-auto py-2 w-full rounded-sm"
				>
					{isDeleting ? "Deleting" : isEditing ? "Editing" : "Adding"}{" "}
					{isItemized
						? committee === COMMITTEE.CULTURAL
							? "Annadaan"
							: "Temple Items"
						: committee}{" "}
					{txnType}
				</Badge>
			)}

			<form.AppForm>
				<form.ErrorMap />
				<div className="flex flex-col gap-6">
					{!shouldHaveTxn && isExpense && (
						<form.AppField name={"isRecurring"}>
							{(field) => (
								<field.BooleanInput
									label="Is this monthly recurring?"
									description={"Auto expense will be added per month"}
									descClass="text-xs"
								/>
							)}
						</form.AppField>
					)}

					{isRecurring && (
						<div className="flex gap-4">
							<form.AppField name={"dateRange.from"}>
								{(field) => (
									<field.FormDateInput
										label="From Date"
										disabled={isDisabled}
									/>
								)}
							</form.AppField>
							<form.AppField name={"dateRange.to"}>
								{(field) => (
									<field.FormDateInput label="To Date" disabled={isDisabled} />
								)}
							</form.AppField>
						</div>
					)}
					<div
						className={cn(
							"grid  gap-6 md:gap-4 w-full",
							!isRecurring && "md:grid-cols-2",
						)}
					>
						{!isRecurring && (
							<form.AppField name={"date"}>
								{(field) => (
									<field.FormDateInput label="Date" disabled={isDisabled} />
								)}
							</form.AppField>
						)}

						{!isItemized && (
							<form.AppField name={"amount"}>
								{(field) => (
									<field.AmountInput
										label="Amount"
										disabled={isDisabled || isItemized}
									/>
								)}
							</form.AppField>
						)}
					</div>

					<div
						className={cn(
							"flex flex-col gap-6",
							isDisabled && "flex-row gap-4 flex-wrap items-center",
						)}
					>
						{isExpense &&
							(isDisabled && isSelfFunded ? (
								<Badge variant="default">Self Funded</Badge>
							) : (
								<form.AppField name={"isSelfFunded"}>
									{(field) => (
										<field.BooleanInput
											label="Is this self funded?"
											description={"Balance not updated for self funded"}
											descClass="text-xs"
										/>
									)}
								</form.AppField>
							))}
						{isDonation &&
							!isItemized &&
							(isDisabled && isAdditional ? (
								<Badge variant="success">Additional Donation</Badge>
							) : (
								<form.AppField name={"donation.isAdditional"}>
									{(field) => (
										<field.BooleanInput
											label="Additional Donation from Resident?"
											description={"Not Annual Contribution"}
											descClass="text-xs"
										/>
									)}
								</form.AppField>
							))}

						<div
							className={cn(
								"flex flex-col gap-3 sm:flex-row sm:gap-6",
								isDisabled && "flex-row gap-4 items-center",
							)}
						>
							{isDonation && isExternal && (isDisabled || isEditing) ? (
								<Badge variant="success">External Donation</Badge>
							) : (
								<form.AppField name={"donation.isExternal"}>
									{(field) => (
										<field.BooleanInput
											label="External donation?"
											description="Not from individual resident"
											descClass="text-xs"
										/>
									)}
								</form.AppField>
							)}

							{isDisabled && isCashTxn ? (
								<Badge variant={"destructive"}>Cash Txn</Badge>
							) : (
								<form.AppField name={"isCashTxn"}>
									{(field) => <field.BooleanInput label="Is Cash Txn?" />}
								</form.AppField>
							)}
						</div>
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
											<field.FormTextInput
												label="Description"
												disabled={isDisabled}
											/>
										)}
									</form.AppField>
								);

							if (!isDonation) return null;

							return <DonorNameInput isDisabled={isDisabled} />;
						}}
					</form.Subscribe>

					<form.AppField name={"userId"}>
						{(field) => (
							<field.FormSelectInput
								label={isDonation ? "Receiver" : "Paid By"}
								isSearchable
								entity={"User"}
								options={memberOptions}
								isLoading={loading1}
								disabled={isDisabled || (isTransfer && isEditing)}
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
										<field.FormSelectInput
											label={"Receiver"}
											isSearchable
											entity={"User"}
											options={options}
											disabled={isDisabled || (isTransfer && isEditing)}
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
							<field.FormTextInput
								label="Additional Remarks"
								disabled={isDisabled}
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
								<AnnadaanForm isEditing={isEditing} isDisabled={isDisabled} />
							);

						return (
							<TempleItemForm isEditing={isEditing} isDisabled={isDisabled} />
						);
					}}
				</form.Subscribe>

				<div className="flex items-center justify-end gap-4 pb-4">
					{auth?.role === "ADMIN" && isDeleting && (
						<Button
							type="button"
							variant="destructive"
							size={"sm"}
							className="w-full"
							onClick={() => deleteTxn({ data: { id } })}
						>
							Confirm Delete
						</Button>
					)}

					{items.length > 0 && isItemized && (
						<Button
							variant={"outline"}
							onClick={clearCart}
							type="button"
							className="w-fit"
						>
							Clear Cart
						</Button>
					)}

					{!isDisabled && (
						<form.SubmitButton label="Submit" className="w-fit" />
					)}
				</div>
			</form.AppForm>
		</div>
	);
}
