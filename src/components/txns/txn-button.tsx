import { Popover } from "@animate-ui/react/primitives/radix-ui";
import type { VariantProps } from "class-variance-authority";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { TXN_TYPE } from "#/lib/constants";
import { cn } from "#/lib/utils";
import { Route } from "#/routes/__root";
import type { Committee, TxnType } from "#/types/enums";
import { Button, type buttonVariants } from "@/components/ui/button";
import { TxnForm } from "./txn-form";
import { TxnFormProvider } from "./txn-form/txn-form-context";

type Props = VariantProps<typeof buttonVariants> & {
	committee: Committee;
	year: number;
	type?: TxnType;
	className?: string;
};

export function TxnButton({ variant = "default", committee, year }: Props) {
	const [open, setOpen] = useState(false);
	const { auth } = Route.useRouteContext();

	return (
		<Popover.Root open={open} onOpenChange={setOpen}>
			<Popover.Trigger asChild>
				<Button
					variant={variant}
					className={cn(
						"group/fab relative flex h-10 md:w-10 w-full items-center overflow-hidden rounded-full px-3 transition-[width] duration-300 ease-in-out hover:w-32",
					)}
				>
					<PlusIcon
						aria-hidden="true"
						className="md:absolute md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 transition-transform duration-300 group-hover/fab:left-3 group-hover/fab:translate-x-0"
					/>
					<span className="md:ml-8 pr-2 whitespace-nowrap md:opacity-0 transition-opacity duration-300 group-hover/fab:opacity-100">
						Add New
					</span>
				</Button>
			</Popover.Trigger>
			<Popover.Portal>
				<Popover.Content
					sideOffset={10}
					className="w-full flex gap-4 bg-card p-4 rounded-sm"
				>
					{Object.values(TXN_TYPE).map((t) => (
						<Button
							key={t}
							variant={
								t === TXN_TYPE.DONATION
									? "success"
									: t === TXN_TYPE.EXPENSE
										? "destructive"
										: "outline"
							}
							size={"sm"}
							onClick={() => setOpen(false)}
							asModal
							className=" capitalize"
							modalTitle={`Add ${t} details`}
							modalContent={
								<TxnFormProvider
									committee={committee}
									year={year}
									type={t}
									userId={auth.userId as string}
								>
									<TxnForm type={t} committee={committee} year={year} />
								</TxnFormProvider>
							}
						>
							{t}
						</Button>
					))}
				</Popover.Content>
			</Popover.Portal>
		</Popover.Root>
	);
}
