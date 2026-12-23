import { Amount } from "#/components/shared/amount";
import { useTypedAppFormContext } from "#/components/ui/form/hooks";
import { cn } from "#/lib/utils";
import { BookingAmt } from "./booking-amt";
import { BookingDeleteBtn } from "./booking-delete-btn";
import { useTxnFormContext } from "./txn-form-context";

type Props = {
	isEditing: boolean;
	isDeleting: boolean;
};

export function TempleItemForm({ isEditing, isDeleting }: Props) {
	const options = useTxnFormContext();
	const form = useTypedAppFormContext({ ...options });

	return (
		<>
			<form.AppField name="donation.bookings" mode="array">
				{(field) => (
					<>
						{field.state.value?.map((b, i) => {
							if (b.item.id.length === 0) return null;

							return (
								<div
									key={b.id}
									className="grid grid-cols-12 items-center gap-4 py-2 border-b -mt-6"
								>
									<div className="col-span-12 font-semibold border-b-2">
										Items
									</div>

									<div className="col-span-2 md:col-span-1">
										<BookingDeleteBtn
											idx={i}
											isEditing={isEditing}
											isDeleting={isDeleting}
										/>
									</div>

									<div className="col-span-5 md:col-span-6 flex flex-col">
										<form.AppField name={`donation.bookings[${i}].item.name`}>
											{(subField) => (
												<span
													className={cn(
														"text-xs md:text-sm truncate capitalize",
														isEditing && " text-muted-foreground",
													)}
												>
													{subField.state.value}
												</span>
											)}
										</form.AppField>
									</div>

									<div className="flex items-center gap-1 col-span-5">
										<BookingAmt idx={i} isEditing={isEditing} />
									</div>
								</div>
							);
						})}
					</>
				)}
			</form.AppField>

			<div className="grid grid-cols-12 items-center gap-4 bg-secondary text-secondary-foreground px-4 py-2 -mt-6">
				<span className="col-span-2"> Total</span>
				<div className="flex items-center justify-end col-span-10">
					<form.Subscribe
						selector={(state) => ({
							amount: state.values.amount,
						})}
					>
						{({ amount }) => (
							<Amount
								amount={amount}
								className={cn("text-xl md:text-2xl text-muted-foreground")}
							/>
						)}
					</form.Subscribe>
				</div>
			</div>
		</>
	);
}
