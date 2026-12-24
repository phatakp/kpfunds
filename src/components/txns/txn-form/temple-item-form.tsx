import { DotSquareIcon } from "lucide-react";
import { Amount } from "#/components/shared/amount";
import { useTypedAppFormContext } from "#/components/ui/form/hooks";
import { cn } from "#/lib/utils";
import { BookingAmt } from "./booking-amt";
import { BookingDeleteBtn } from "./booking-delete-btn";
import { useTxnFormContext } from "./txn-form-context";

type Props = {
	isEditing: boolean;
	isDisabled: boolean;
};

export function TempleItemForm({ isEditing, isDisabled }: Props) {
	const options = useTxnFormContext();
	const form = useTypedAppFormContext({ ...options });

	return (
		<div className="flex flex-col gap-4 w-full">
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

									<div className="col-span-5 md:col-span-6 flex flex-col">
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
									</div>

									<div className="flex items-center gap-1 col-span-5">
										<BookingAmt idx={i} isDisabled={isDisabled} />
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
