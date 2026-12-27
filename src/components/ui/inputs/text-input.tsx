import { XIcon } from "lucide-react";
import type { ReactNode } from "react";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupInput,
} from "#/components/ui/input-group";
import { cn } from "#/lib/utils";

type Props = {
	name: string;
	value: string | number | undefined;
	setValue: (v: string | number | undefined) => void;
	icon?: ReactNode;
	handleBlur?: () => void;
	disabled?: boolean;
	isInvalid?: boolean;
	showClearBtn?: boolean;
	placeholder?: string;
	className?: string;
	type?: "text" | "number";
};
export function TextInput({
	name,
	className,
	value,
	setValue,
	icon,
	handleBlur,
	disabled = false,
	isInvalid = false,
	placeholder,
	showClearBtn = false,
	type = "text",
}: Props) {
	return (
		<InputGroup className={cn("bg-input/30", disabled && "opacity-80")}>
			{icon && <InputGroupAddon>{icon}</InputGroupAddon>}
			<InputGroupInput
				placeholder={placeholder}
				name={name}
				value={value}
				onBlur={handleBlur}
				onChange={(e) =>
					setValue(
						e.target.value === "" && type === "number"
							? 0
							: e.target.value === ""
								? ""
								: type === "number"
									? +e.target.value
									: e.target.value,
					)
				}
				onFocus={(e) => e.target.select()}
				aria-invalid={isInvalid}
				className={cn("w-full", className)}
			/>
			{showClearBtn && value && (
				<InputGroupAddon align="inline-end">
					<InputGroupButton
						variant={"secondary"}
						aria-label="Clear"
						title="Clear"
						size="icon-xs"
						onClick={() => {
							setValue("");
						}}
					>
						<XIcon />
					</InputGroupButton>
				</InputGroupAddon>
			)}
		</InputGroup>
	);
}
