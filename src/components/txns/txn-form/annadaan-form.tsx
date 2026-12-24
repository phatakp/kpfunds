import { DotSquareIcon } from "lucide-react";
import { Amount } from "#/components/shared/amount";
import { useTypedAppFormContext } from "#/components/ui/form/hooks";
import { cn } from "#/lib/utils";
import { BookingDeleteBtn } from "./booking-delete-btn";
import { BookingQty } from "./booking-qty";
import { useTxnFormContext } from "./txn-form-context";

type Props = {
	isEditing: boolean;
	isDisabled: boolean;
};

export function AnnadaanForm({ isEditing, isDisabled }: Props) {
	const options = useTxnFormContext();
	const form = useTypedAppFormContext({ ...options });

	return (
		<div className="flex flex-col gap-4">
			<div
				className={cn(
					"font-semibold border-b-2",
					isDisabled || isEditing
						? "text-muted-foreground"
						: "text-foreground/90",
				)}
			>
				Items
			</div>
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
									<div className="col-span-2 md:col-span-1">
										{isDisabled ? (
											<DotSquareIcon className="size-3.5 text-muted-foreground" />
										) : (
											<BookingDeleteBtn idx={i} />
										)}
									</div>

									<div className="col-span-8 md:col-span-5 flex flex-col">
										<form.AppField name={`donation.bookings[${i}].item.name`}>
											{(subField) => (
												<span
													className={cn(
														"text-xs md:text-sm truncate capitalize",
														(isEditing || isDisabled) &&
															" text-muted-foreground",
													)}
												>
													{subField.state.value}
												</span>
											)}
										</form.AppField>

										<div className="flex items-center justify-between gap-1 pr-4">
											<form.AppField
												name={`donation.bookings[${i}].item.price`}
											>
												{(subField) => (
													<Amount
														amount={subField.state.value}
														iconClass="size-3"
														containerClass="justify-start"
														className={cn("text-sm text-muted-foreground")}
													/>
												)}
											</form.AppField>

											<span className="md:hidden text-muted-foreground text-sm">
												X
											</span>

											<div className="flex md:hidden col-span-4">
												<BookingQty
													idx={i}
													isDisabled={isEditing || isDisabled}
												/>
											</div>
										</div>
									</div>

									<div className="md:flex items-center gap-1 md:col-span-4 hidden">
										<BookingQty idx={i} isDisabled={isEditing || isDisabled} />
									</div>

									<div className="flex items-center justify-end col-span-2">
										<form.Subscribe
											selector={(state) => ({
												bookingQty: state.values.donation.bookings[i].quantity,
												price: state.values.donation.bookings[i].item.price,
											})}
										>
											{({ bookingQty, price }) => (
												<form.AppField name={`donation.bookings[${i}].amount`}>
													{() => (
														<Amount
															amount={bookingQty * price}
															iconClass="size-3 md:size-4"
															className={cn("text-base text-muted-foreground")}
														/>
													)}
												</form.AppField>
											)}
										</form.Subscribe>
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
		</div>
	);
}
